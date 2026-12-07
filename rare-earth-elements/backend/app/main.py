from datetime import datetime, timezone
from functools import lru_cache
import httpx
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt
from jose.exceptions import JWTError
from pydantic_settings import BaseSettings
from sqlalchemy import create_engine, text
from sqlalchemy.exc import SQLAlchemyError

class Settings(BaseSettings):
    app_name: str = "Eramarindo REE API"
    database_url: str
    oidc_issuer: str
    oidc_audience: str
    oidc_jwks_url: str
    oidc_role_claim: str = "roles"
    cors_origins: str = ""
    class Config:
        env_file = ".env"
settings = Settings()
engine = create_engine(settings.database_url, pool_pre_ping=True)
bearer = HTTPBearer(auto_error=False)

ROLE_PERMISSIONS = {
 "board":{"project:read","evidence:read","risk:read","decision:approve"},
 "executive_sponsor":{"project:read","project:write","evidence:read","risk:read","decision:approve"},
 "project_director":{"project:read","project:write","evidence:read","evidence:write","risk:read","risk:write"},
 "geology":{"project:read","evidence:read","evidence:write"},
 "metallurgy":{"project:read","evidence:read","evidence:write"},
 "finance":{"project:read","evidence:read","risk:read"},
 "legal":{"project:read","evidence:read","evidence:write","risk:read"},
 "esg_hse":{"project:read","evidence:read","evidence:write","risk:read","risk:write"},
 "procurement":{"project:read","evidence:read"},
 "auditor":{"project:read","evidence:read","risk:read","audit:read"},
 "read_only":{"project:read","evidence:read","risk:read"}
}

@lru_cache(maxsize=1)
def jwks():
    if ".invalid" in settings.oidc_issuer or ".invalid" in settings.oidc_jwks_url:
        raise RuntimeError("Configure a valid OIDC issuer and JWKS endpoint")
    response = httpx.get(settings.oidc_jwks_url, timeout=5.0)
    response.raise_for_status()
    return response.json()

def authenticated_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if credentials is None:
        raise HTTPException(401, "Bearer token required")
    try:
        claims = jwt.decode(credentials.credentials, jwks(), algorithms=["RS256"],
            audience=settings.oidc_audience, issuer=settings.oidc_issuer,
            options={"verify_at_hash": False})
    except (JWTError, httpx.HTTPError, RuntimeError, ValueError):
        raise HTTPException(401, "Invalid or unverifiable access token")
    roles = claims.get(settings.oidc_role_claim, [])
    if isinstance(roles, str): roles = [roles]
    return {"subject": claims.get("sub"), "roles": [r for r in roles if r in ROLE_PERMISSIONS]}

def require(permission: str):
    def guard(user=Depends(authenticated_user)):
        if not any(permission in ROLE_PERMISSIONS[r] for r in user["roles"]):
            raise HTTPException(403, "Insufficient role permission")
        return user
    return guard

app = FastAPI(title=settings.app_name, version="0.1.0")

@app.get("/health")
def health():
    try:
        with engine.connect() as conn: conn.execute(text("SELECT 1"))
        return {"status":"ok","database":"reachable","at":datetime.now(timezone.utc).isoformat()}
    except SQLAlchemyError:
        raise HTTPException(503, "Database unavailable")

@app.get("/v1/projects")
def projects(user=Depends(require("project:read"))):
    with engine.connect() as conn:
        rows=conn.execute(text("SELECT project_id,project_code,project_name,commodity,project_stage,created_at FROM projects ORDER BY created_at DESC LIMIT 500")).mappings().all()
    return [dict(r) for r in rows]

@app.post("/v1/projects", status_code=201)
def create_project(payload: dict, user=Depends(require("project:write"))):
    for key in ("project_code","project_name","commodity"):
        if not isinstance(payload.get(key),str) or not payload[key].strip():
            raise HTTPException(422, f"{key} is required")
    with engine.begin() as conn:
        row=conn.execute(text("""INSERT INTO projects(project_code,project_name,commodity,created_by)
          VALUES(:code,:name,:commodity,:actor)
          RETURNING project_id,project_code,project_name,commodity,project_stage,created_at"""),
          {"code":payload["project_code"].strip(),"name":payload["project_name"].strip(),
           "commodity":payload["commodity"].strip(),"actor":user["subject"]}).mappings().one()
        conn.execute(text("""INSERT INTO audit_events(actor_subject,action,entity_type,entity_id)
          VALUES(:actor,'project.create','project',:id)"""),
          {"actor":user["subject"],"id":row["project_id"]})
    return dict(row)

@app.get("/v1/projects/{project_id}/evidence")
def evidence(project_id: str, user=Depends(require("evidence:read"))):
    with engine.connect() as conn:
        rows=conn.execute(text("""SELECT evidence_id,category,title,source_reference,observed_at,
          verification_status,confidentiality FROM evidence WHERE project_id=:pid ORDER BY uploaded_at DESC LIMIT 1000"""),
          {"pid":project_id}).mappings().all()
    return [dict(r) for r in rows]

@app.post("/v1/projects/{project_id}/evidence", status_code=201)
def add_evidence(project_id: str, payload: dict, user=Depends(require("evidence:write"))):
    for key in ("category","title","source_reference","observed_at"):
        if not payload.get(key): raise HTTPException(422, f"{key} is required")
    with engine.begin() as conn:
        row=conn.execute(text("""INSERT INTO evidence(project_id,category,title,source_reference,observed_at,confidentiality,uploaded_by)
          VALUES(:pid,:category,:title,:source,:observed,:conf,:actor)
          RETURNING evidence_id,project_id,title,verification_status,uploaded_at"""),
          {"pid":project_id,"category":payload["category"],"title":payload["title"],
           "source":payload["source_reference"],"observed":payload["observed_at"],
           "conf":payload.get("confidentiality","internal"),"actor":user["subject"]}).mappings().one()
        conn.execute(text("""INSERT INTO audit_events(actor_subject,action,entity_type,entity_id)
          VALUES(:actor,'evidence.create','evidence',:id)"""),
          {"actor":user["subject"],"id":row["evidence_id"]})
    return dict(row)
