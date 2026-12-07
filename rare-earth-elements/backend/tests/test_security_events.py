import json
import logging
from starlette.requests import Request
from app.security_events import log_access_denial

def test_security_event_is_structured_and_does_not_include_credentials(caplog):
    scope = {
        "type": "http",
        "method": "POST",
        "path": "/v1/projects/abc/evidence",
        "query_string": b"access_token=must-not-be-logged",
        "headers": [(b"authorization", b"Bearer must-not-be-logged")],
        "server": ("testserver", 80),
        "client": ("127.0.0.1", 1234),
        "scheme": "http",
    }
    request = Request(scope)
    request.state.request_id = "test-request-001"
    with caplog.at_level(logging.WARNING, logger="ree.security"):
        log_access_denial(request, 403)
    payload = json.loads(caplog.records[-1].message)
    assert payload["event"] == "api_access_denied"
    assert payload["status_code"] == 403
    assert payload["request_id"] == "test-request-001"
    assert "must-not-be-logged" not in caplog.text
    assert "access_token" not in caplog.text
