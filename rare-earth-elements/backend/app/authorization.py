from uuid import UUID
from fastapi import HTTPException
from sqlalchemy import text

def ensure_project_member(conn, project_id: UUID, subject: str) -> None:
    active = conn.execute(
        text("""SELECT 1 FROM project_members
                WHERE project_id=:project_id AND subject=:subject
                  AND revoked_at IS NULL"""),
        {"project_id": project_id, "subject": subject},
    ).first()
    if not active:
        # Deliberately use 404 to avoid disclosing whether an inaccessible project exists.
        raise HTTPException(status_code=404, detail="Project not found")

def ensure_project_owner(conn, project_id: UUID, subject: str) -> None:
    owner = conn.execute(
        text("""SELECT 1 FROM project_members
                WHERE project_id=:project_id AND subject=:subject
                  AND membership_role='owner' AND revoked_at IS NULL"""),
        {"project_id": project_id, "subject": subject},
    ).first()
    if not owner:
        raise HTTPException(status_code=404, detail="Project not found")
