from uuid import uuid4

from fastapi.testclient import TestClient

from app import main


def set_identity(subject: str, roles: list[str]) -> None:
    main.app.dependency_overrides[main.authenticated_user] = lambda: {
        "subject": subject,
        "roles": roles,
    }


def test_project_membership_controls_real_api_routes():
    client = TestClient(main.app)
    owner = "integration-owner-" + uuid4().hex
    member = "integration-member-" + uuid4().hex
    project_code = "REE-" + uuid4().hex[:16].upper()

    try:
        set_identity(owner, ["project_director"])
        created = client.post("/v1/projects", json={
            "project_code": project_code,
            "project_name": "REE Access Control Test",
            "commodity": "Rare Earth Elements",
            "country_code": "ID",
        })
        assert created.status_code == 201, created.text
        project_id = created.json()["project_id"]

        # A project creator is automatically an owner and cannot downgrade
        # their own owner membership through the member-grant endpoint.
        self_grant = client.post(
            f"/v1/projects/{project_id}/members",
            json={"subject": owner},
        )
        assert self_grant.status_code == 409

        # A different identity cannot see the project before being added.
        set_identity(member, ["geology"])
        assert client.get("/v1/projects").json() == []
        hidden = client.get(f"/v1/projects/{project_id}/evidence")
        assert hidden.status_code == 404

        # Owner grants membership; member can now see the project and submit evidence.
        set_identity(owner, ["project_director"])
        grant = client.post(
            f"/v1/projects/{project_id}/members",
            json={"subject": member},
        )
        assert grant.status_code == 201, grant.text

        set_identity(member, ["geology"])
        visible = client.get("/v1/projects")
        assert visible.status_code == 200
        assert [row["project_id"] for row in visible.json()] == [project_id]

        evidence = client.post(
            f"/v1/projects/{project_id}/evidence",
            json={
                "category": "geology",
                "title": "Integration test evidence",
                "source_reference": "TEST-REF-001",
                "observed_at": "2026-12-07",
                "confidentiality": "internal",
            },
        )
        assert evidence.status_code == 201, evidence.text

        # An unrelated project identifier is not disclosed to a non-member.
        unknown_project = uuid4()
        unknown = client.get(f"/v1/projects/{unknown_project}/evidence")
        assert unknown.status_code == 404
        unknown_write = client.post(
            f"/v1/projects/{unknown_project}/evidence",
            json={
                "category": "geology",
                "title": "Unauthorized evidence",
                "source_reference": "TEST-REF-UNAUTHORIZED",
                "observed_at": "2026-12-07",
            },
        )
        assert unknown_write.status_code == 404

        # Owner revokes membership; all project-scoped access is removed.
        set_identity(owner, ["project_director"])
        revoked = client.delete(f"/v1/projects/{project_id}/members/{member}")
        assert revoked.status_code == 204

        set_identity(member, ["geology"])
        assert client.get("/v1/projects").json() == []
        denied = client.get(f"/v1/projects/{project_id}/evidence")
        assert denied.status_code == 404
        denied_write = client.post(
            f"/v1/projects/{project_id}/evidence",
            json={
                "category": "geology",
                "title": "Evidence after revocation",
                "source_reference": "TEST-REF-REVOKED",
                "observed_at": "2026-12-07",
            },
        )
        assert denied_write.status_code == 404
    finally:
        main.app.dependency_overrides.clear()
