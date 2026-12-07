from types import SimpleNamespace
from uuid import uuid4
import pytest
from fastapi import HTTPException
from app.authorization import ensure_project_member, ensure_project_owner

class FakeConnection:
    def __init__(self, row):
        self.row = row
        self.statement = None
        self.params = None

    def execute(self, statement, params):
        self.statement = str(statement)
        self.params = params
        return SimpleNamespace(first=lambda: self.row)

def test_active_project_member_is_allowed():
    conn = FakeConnection((1,))
    project_id = uuid4()
    ensure_project_member(conn, project_id, "user-123")
    assert conn.params == {"project_id": project_id, "subject": "user-123"}
    assert "revoked_at IS NULL" in conn.statement

def test_non_member_is_denied_without_project_disclosure():
    conn = FakeConnection(None)
    with pytest.raises(HTTPException) as error:
        ensure_project_member(conn, uuid4(), "user-456")
    assert error.value.status_code == 404
    assert error.value.detail == "Project not found"

def test_only_active_owner_can_manage_members():
    conn = FakeConnection(None)
    with pytest.raises(HTTPException) as error:
        ensure_project_owner(conn, uuid4(), "member-1")
    assert error.value.status_code == 404
    assert "membership_role='owner'" in conn.statement
    assert "revoked_at IS NULL" in conn.statement
