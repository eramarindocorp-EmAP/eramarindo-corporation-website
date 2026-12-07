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
    non_owner_director = "integration-director-" + uuid4().hex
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

        # Seed a risk as the project owner so a read-only auditor can verify
        # that risk visibility follows the same project-membership boundary.
        owner_risk = client.post(
            f"/v1/projects/{project_id}/risks",
            json={
                "category": "technical",
                "title": "Integration test risk",
                "likelihood": 2,
                "impact": 4,
                "risk_owner": owner,
                "mitigation_plan": "Validate route authorization",
            },
        )
        assert owner_risk.status_code == 201, owner_risk.text

        # A project creator is automatically an owner and cannot downgrade
        # their own owner membership through the member-grant endpoint.
        self_grant = client.post(
            f"/v1/projects/{project_id}/members",
            json={"subject": owner},
        )
        assert self_grant.status_code == 409
        self_revoke = client.delete(f"/v1/projects/{project_id}/members/{owner}")
        assert self_revoke.status_code == 400

        # A different identity cannot see project, evidence or risk records.
        set_identity(member, ["auditor"])
        assert client.get("/v1/projects").json() == []
        hidden = client.get(f"/v1/projects/{project_id}/evidence")
        assert hidden.status_code == 404
        hidden_risks = client.get(f"/v1/projects/{project_id}/risks")
        assert hidden_risks.status_code == 404

        # Owner grants membership; member can now see the project and submit evidence.
        set_identity(owner, ["project_director"])
        grant = client.post(
            f"/v1/projects/{project_id}/members",
            json={"subject": member},
        )
        assert grant.status_code == 201, grant.text

        # A project-director role without owner membership cannot manage members.
        set_identity(non_owner_director, ["project_director"])
        denied_grant = client.post(
            f"/v1/projects/{project_id}/members",
            json={"subject": "unauthorized-" + uuid4().hex},
        )
        assert denied_grant.status_code == 404
        denied_revoke = client.delete(f"/v1/projects/{project_id}/members/{member}")
        assert denied_revoke.status_code == 404

        set_identity(member, ["geology"])
        visible = client.get("/v1/projects")
        assert visible.status_code == 200
        assert [row["project_id"] for row in visible.json()] == [project_id]

        set_identity(member, ["auditor"])
        member_risks = client.get(f"/v1/projects/{project_id}/risks")
        assert member_risks.status_code == 200
        assert [row["risk_id"] for row in member_risks.json()] == [owner_risk.json()["risk_id"]]
        audit_visible = client.get("/v1/audit-events")
        assert audit_visible.status_code == 200
        assert any(row["project_id"] == project_id for row in audit_visible.json())

        set_identity(member, ["geology"])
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

        # Create a separate real project owned by another identity. A member
        # of the first project must not read or write the second project's
        # evidence, even when the project identifier is valid.
        second_owner = "integration-second-owner-" + uuid4().hex
        set_identity(second_owner, ["project_director"])
        second_project = client.post("/v1/projects", json={
            "project_code": "REE-" + uuid4().hex[:16].upper(),
            "project_name": "REE Cross-Project Isolation Test",
            "commodity": "Rare Earth Elements",
            "country_code": "ID",
        })
        assert second_project.status_code == 201, second_project.text
        second_project_id = second_project.json()["project_id"]

        set_identity(member, ["geology"])
        cross_project_read = client.get(f"/v1/projects/{second_project_id}/evidence")
        assert cross_project_read.status_code == 404
        cross_project_write = client.post(
            f"/v1/projects/{second_project_id}/evidence",
            json={
                "category": "geology",
                "title": "Cross-project unauthorized evidence",
                "source_reference": "TEST-REF-CROSS-PROJECT",
                "observed_at": "2026-12-07",
            },
        )
        assert cross_project_write.status_code == 404

        # A geology role may submit evidence but must not create project risks.
        denied_risk_write = client.post(
            f"/v1/projects/{project_id}/risks",
            json={
                "category": "technical",
                "title": "Unauthorized geology risk write",
                "likelihood": 2,
                "impact": 2,
                "risk_owner": member,
                "mitigation_plan": "This write must be denied by role policy",
            },
        )
        assert denied_risk_write.status_code == 403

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

        set_identity(member, ["geology", "auditor"])
        assert client.get("/v1/projects").json() == []
        denied = client.get(f"/v1/projects/{project_id}/evidence")
        assert denied.status_code == 404
        assert client.get(f"/v1/projects/{project_id}/risks").status_code == 404
        # Audit visibility requires the auditor role and is still filtered by
        # active project membership after revocation.
        set_identity(member, ["auditor"])
        audit_after_revocation = client.get("/v1/audit-events")
        assert audit_after_revocation.status_code == 200
        assert all(row["project_id"] != project_id for row in audit_after_revocation.json())

        # Geology does not have audit:read, so this is a role denial (403),
        # distinct from project-membership concealment (404) above.
        set_identity(member, ["geology"])
        assert client.get("/v1/audit-events").status_code == 403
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

def test_concurrent_member_grants_are_idempotent():
    from concurrent.futures import ThreadPoolExecutor

    owner = "integration-concurrent-owner-" + uuid4().hex
    member = "integration-concurrent-member-" + uuid4().hex
    project_code = "REE-" + uuid4().hex[:16].upper()

    set_identity(owner, ["project_director"])
    try:
        with TestClient(main.app) as client:
            created = client.post("/v1/projects", json={
                "project_code": project_code,
                "project_name": "REE Concurrent Membership Test",
                "commodity": "Rare Earth Elements",
                "country_code": "ID",
            })
        assert created.status_code == 201, created.text
        project_id = created.json()["project_id"]

        def grant_member(_):
            with TestClient(main.app) as client:
                return client.post(
                    f"/v1/projects/{project_id}/members",
                    json={"subject": member},
                )

        # Simultaneous retries must converge on one active membership rather
        # than creating duplicates or returning intermittent server errors.
        with ThreadPoolExecutor(max_workers=6) as executor:
            responses = list(executor.map(grant_member, range(6)))

        assert all(response.status_code == 201 for response in responses), [
            response.status_code for response in responses
        ]

        set_identity(member, ["geology"])
        with TestClient(main.app) as client:
            visible_projects = client.get("/v1/projects")
        assert visible_projects.status_code == 200
        assert [row["project_id"] for row in visible_projects.json()] == [project_id]
    finally:
        main.app.dependency_overrides.clear()

