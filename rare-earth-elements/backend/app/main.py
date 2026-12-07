from contextlib import asynccontextmanager
from datetime import datetime, timezone
from functools import lru_cache
from uuid import UUID
import httpx
import jwt
from jwt import PyJWKClient
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import create_engine, text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from .schemas import ProjectCreate, EvidenceCreate, RiskCreate

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    app_name: str = "Eramarindo REE API"
    app_env: str = "development"
    database_url: str
    oidc_issuer: str
    oidc_audience: str
    oidc_jwks_url: str
    oidc_role_claim: str = "roles"
    cors_origins: str = ""

settings = Settings()
engine = create_engine(settings.database_url, pool_pre_ping=True, pool_size=5, max_overflow=10)
bearer = HTTPBearer(auto_error=False)

ROLE_PERMISSIONS = {
    "board": {"project:read","evidence:read","risk:read","audit:read","decision:approve"},
    "executive_sponsor": {"project:read","project:write","evidence:read","risk:read","audit:read","decision:approve"},
    "project_director": {"project:read","project:write","evidence:read","evidence:write","risk:read","risk:write","audit:read"},
    "geology": {"project:read","evidence:read","evidence:write"},
    "metallurgy": {"project:read","evidence:read","evidence:write"},
    "finance": {"project:read","evidence:read","risk:read"},
    "legal": {"project:read","evidence:read","evidence:write","risk:read"},
    "esg_hse": {"project:read","evidence:read","evidence:write","risk:read","risk:write"},
    "procurement": {"project:read","evidence:read"},
    "auditor": {"project:read","evidence:read","risk:read","audit:read"},
    "read_only": {"project:read","evidence:read","risk:read"},
}

@lru_cache(maxsize=1)
def jwks_client():
    if ".invalid" in settings.oidc_issuer or ".invalid" in settings.oidc_jwks_url:
        raise RuntimeError("Valid OIDC issuer and JWKS URL must be configured")
    return PyJWKClient(settings.oidc_jwks_url, cache_jwk_set=True, lifespan=300, timeout=5)

def authenticated_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if credentials is None:
        raise HTTPException(status_code=401, detail="Bearer token required", headers={"WWW-Authenticate":"Bearer"})
    try:
        key = jwks_client().get_signing_key_from_jwt(credentials.credentials)
        claims = jwt.decode(credentials.credentials, key.key, algorithms=["RS256"],
            audience=settings.oidc_audience, issuer=settings.oidc_issuer,
            options={"require":["exp","iat","sub"], "verify_signature":True})
    except (jwt.PyJWTError, httpx.HTTPError, RuntimeError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid or unverifiable access token", headers={"WWW-Authenticate":"Bearer"})
    roles = claims.get(settings.oidc_role_claim, [])
    if isinstance(roles, str):
        roles = [roles]
    if not isinstance(roles, list):
        roles = []
    return {"subject":claims["sub"], "roles":[role for role in roles if role in ROLE_PERMISSIONS]}

def require(permission: str):
    def guard(user=Depends(authenticated_user)):
        if not any(permission in ROLE_PERMISSIONS[role] for role in user["roles"]):
            raise HTTPException(status_code=403, detail="Insufficient role permission")
        return user
    return guard

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    engine.dispose()

docs_enabled = settings.app_env.lower() != "production"
app = FastAPI(title=settings.app_name, version="0.2.0",
    docs_url="/docs" if docs_enabled else None,
    redoc_url="/redoc" if docs_enabled else None,
    openapi_url="/openapi.json" if docs_enabled else None,
    lifespan=lifespan)
origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
        allow_methods=["GET","POST"], allow_headers=["Authorization","Content-Type"])

@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    if request.url.path not in {"/docs", "/redoc", "/openapi.json"}:
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
    return response

@app.exception_handler(SQLAlchemyError)
async def database_error_handler(request: Request, exc: SQLAlchemyError):
    return JSONResponse(status_code=503, content={"detail":"Database operation unavailable"})

@app.get("/health/live")
def live():
    return {"status":"alive","at":datetime.now(timezone.utc).isoformat()}

@app.get("/health/ready")
def ready():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status":"ready"}
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Service not ready")

@app.get("/v1/projects")
def projects(user=Depends(require("project:read"))):
    with engine.connect() as conn:
        rows=conn.execute(text("""SELECT project_id,project_code,project_name,commodity,project_stage,created_at
          FROM projects ORDER BY created_at DESC LIMIT 500""")).mappings().all()
    return [dict(row) for row in rows]

@app.post("/v1/projects", status_code=201)
def create_project(payload: ProjectCreate, user=Depends(require("project:write"))):
    data=payload.model_dump()
    try:
        with engine.begin() as conn:
            row=conn.execute(text("""INSERT INTO projects(project_code,project_name,commodity,country_code,province_code,created_by)
              VALUES(:project_code,:project_name,:commodity,:country_code,:province_code,:actor)
              RETURNING project_id,project_code,project_name,commodity,project_stage,created_at"""),
              {**data,"actor":user["subject"]}).mappings().one()
            conn.execute(text("""INSERT INTO audit_events(actor_subject,action,entity_type,entity_id)
              VALUES(:actor,'project.create','project',:entity_id)"""),
              {"actor":user["subject"],"entity_id":row["project_id"]})
        return dict(row)
    except IntegrityError:
        raise HTTPException(status_code=409, detail="Project code already exists")

@app.get("/v1/projects/{project_id}/evidence")
def evidence(project_id: UUID, user=Depends(require("evidence:read"))):
    with engine.connect() as conn:
        rows=conn.execute(text("""SELECT evidence_id,category,title,source_reference,observed_at,
          verification_status,confidentiality FROM evidence WHERE project_id=:pid ORDER BY uploaded_at DESC LIMIT 1000"""),
          {"pid":project_id}).mappings().all()
    return [dict(row) for row in rows]

@app.post("/v1/projects/{project_id}/evidence", status_code=201)
def add_evidence(project_id: UUID, payload: EvidenceCreate, user=Depends(require("evidence:write"))):
    data=payload.model_dump()
    with engine.begin() as conn:
        exists=conn.execute(text("SELECT 1 FROM projects WHERE project_id=:pid"),{"pid":project_id}).first()
        if not exists:
            raise HTTPException(status_code=404, detail="Project not found")
        row=conn.execute(text("""INSERT INTO evidence(project_id,category,title,source_reference,observed_at,confidentiality,uploaded_by)
          VALUES(:pid,:category,:title,:source_reference,:observed_at,:confidentiality,:actor)
          RETURNING evidence_id,project_id,title,verification_status,uploaded_at"""),
          {**data,"pid":project_id,"actor":user["subject"]}).mappings().one()
        conn.execute(text("""INSERT INTO audit_events(actor_subject,action,entity_type,entity_id)
          VALUES(:actor,'evidence.create','evidence',:entity_id)"""),
          {"actor":user["subject"],"entity_id":row["evidence_id"]})
    return dict(row)

@app.get("/v1/projects/{project_id}/risks")
def risks(project_id: UUID, user=Depends(require("risk:read"))):
    with engine.connect() as conn:
        rows=conn.execute(text("""SELECT risk_id,category,title,likelihood,impact,risk_owner,mitigation_plan,status,created_at
          FROM risks WHERE project_id=:pid ORDER BY created_at DESC LIMIT 1000"""),{"pid":project_id}).mappings().all()
    return [dict(row) for row in rows]

@app.post("/v1/projects/{project_id}/risks", status_code=201)
def add_risk(project_id: UUID, payload: RiskCreate, user=Depends(require("risk:write"))):
    data=payload.model_dump()
    with engine.begin() as conn:
        exists=conn.execute(text("SELECT 1 FROM projects WHERE project_id=:pid"),{"pid":project_id}).first()
        if not exists:
            raise HTTPException(status_code=404, detail="Project not found")
        row=conn.execute(text("""INSERT INTO risks(project_id,category,title,likelihood,impact,risk_owner,mitigation_plan)
          VALUES(:pid,:category,:title,:likelihood,:impact,:risk_owner,:mitigation_plan)
          RETURNING risk_id,project_id,category,title,likelihood,impact,risk_owner,status,created_at"""),
          {**data,"pid":project_id}).mappings().one()
        conn.execute(text("""INSERT INTO audit_events(actor_subject,action,entity_type,entity_id)
          VALUES(:actor,'risk.create','risk',:entity_id)"""),
          {"actor":user["subject"],"entity_id":row["risk_id"]})
    return dict(row)

@app.get("/v1/audit-events")
def audit_events(user=Depends(require("audit:read"))):
    with engine.connect() as conn:
        rows=conn.execute(text("""SELECT audit_event_id,actor_subject,action,entity_type,entity_id,event_at
          FROM audit_events ORDER BY event_at DESC LIMIT 500""")).mappings().all()
    return [dict(row) for row in rows]
