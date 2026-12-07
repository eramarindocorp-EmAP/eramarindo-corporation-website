from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app import main


def _key_pair():
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    return private_key, private_key.public_key()


def _credentials(private_key, *, issuer=None, audience=None, expires_delta=60, roles=None):
    now = datetime.now(timezone.utc)
    claims = {
        "sub": "identity-user-001",
        "iss": issuer or main.settings.oidc_issuer,
        "aud": audience or main.settings.oidc_audience,
        "iat": now,
        "exp": now + timedelta(seconds=expires_delta),
        "roles": roles if roles is not None else ["geology", "unapproved-role"],
    }
    token = jwt.encode(claims, private_key, algorithm="RS256")
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)


def test_valid_rs256_token_returns_only_allowlisted_roles(monkeypatch):
    private_key, public_key = _key_pair()
    monkeypatch.setattr(
        main,
        "jwks_client",
        lambda: SimpleNamespace(
            get_signing_key_from_jwt=lambda token: SimpleNamespace(key=public_key)
        ),
    )
    user = main.authenticated_user(_credentials(private_key))
    assert user == {"subject": "identity-user-001", "roles": ["geology"]}


def test_wrong_audience_is_rejected(monkeypatch):
    private_key, public_key = _key_pair()
    monkeypatch.setattr(
        main,
        "jwks_client",
        lambda: SimpleNamespace(
            get_signing_key_from_jwt=lambda token: SimpleNamespace(key=public_key)
        ),
    )
    with pytest.raises(HTTPException) as error:
        main.authenticated_user(_credentials(private_key, audience="wrong-api"))
    assert error.value.status_code == 401


def test_expired_token_is_rejected(monkeypatch):
    private_key, public_key = _key_pair()
    monkeypatch.setattr(
        main,
        "jwks_client",
        lambda: SimpleNamespace(
            get_signing_key_from_jwt=lambda token: SimpleNamespace(key=public_key)
        ),
    )
    with pytest.raises(HTTPException) as error:
        main.authenticated_user(_credentials(private_key, expires_delta=-10))
    assert error.value.status_code == 401


def test_invalid_signature_is_rejected(monkeypatch):
    trusted_private, trusted_public = _key_pair()
    attacker_private, _ = _key_pair()
    monkeypatch.setattr(
        main,
        "jwks_client",
        lambda: SimpleNamespace(
            get_signing_key_from_jwt=lambda token: SimpleNamespace(key=trusted_public)
        ),
    )
    with pytest.raises(HTTPException) as error:
        main.authenticated_user(_credentials(attacker_private))
    assert error.value.status_code == 401


def test_missing_bearer_credentials_are_rejected():
    with pytest.raises(HTTPException) as error:
        main.authenticated_user(None)
    assert error.value.status_code == 401


def test_permission_guard_denies_unassigned_roles():
    guard = main.require("evidence:write")
    with pytest.raises(HTTPException) as error:
        guard({"subject": "unknown-user", "roles": []})
    assert error.value.status_code == 403

def test_malformed_role_claim_entries_are_ignored(monkeypatch):
    private_key, public_key = _key_pair()
    monkeypatch.setattr(
        main,
        "jwks_client",
        lambda: SimpleNamespace(
            get_signing_key_from_jwt=lambda token: SimpleNamespace(key=public_key)
        ),
    )
    credentials = _credentials(
        private_key,
        roles=["geology", {"role": "project_director"}, 123, None, "unapproved-role"],
    )
    user = main.authenticated_user(credentials)
    assert user == {"subject": "identity-user-001", "roles": ["geology"]}


def test_non_list_non_string_role_claim_is_denied_without_server_error(monkeypatch):
    private_key, public_key = _key_pair()
    monkeypatch.setattr(
        main,
        "jwks_client",
        lambda: SimpleNamespace(
            get_signing_key_from_jwt=lambda token: SimpleNamespace(key=public_key)
        ),
    )
    credentials = _credentials(private_key, roles={"role": "project_director"})
    user = main.authenticated_user(credentials)
    assert user == {"subject": "identity-user-001", "roles": []}

