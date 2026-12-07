import json
import logging
from fastapi import Request

logger = logging.getLogger("ree.security")

def log_access_denial(request: Request, status_code: int) -> None:
    # Never log bearer tokens, request bodies, query strings or credentials.
    payload = {
        "event": "api_access_denied",
        "status_code": status_code,
        "method": request.method,
        "path": request.url.path,
        "request_id": getattr(request.state, "request_id", None),
    }
    logger.warning(json.dumps(payload, separators=(",", ":"), ensure_ascii=True))
