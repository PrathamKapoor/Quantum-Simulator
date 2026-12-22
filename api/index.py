"""Vercel HTTP-only simulator entrypoint.

The original local ASGI application's persistent queue and SQLite lifespan are
not started. Stateless scientific requests use its unchanged route handlers.
"""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from backend.app.api.main import app as laboratory, _check_quantum_engine, _check_network_engine

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

@app.middleware("http")
async def hosted_capabilities(request: Request, call_next):
    path = request.url.path
    if path == "/api/health":
        checks = {"quantum_engine": _check_quantum_engine(),
                  "network_engine": _check_network_engine(),
                  "database": {"status": "unavailable"},
                  "worker": {"status": "unavailable", "workers": 0}}
        healthy = all(checks[k]["status"] == "ok" for k in ("quantum_engine", "network_engine"))
        return JSONResponse({"status": "ok" if healthy else "degraded",
                             "mode": "hosted-stateless", "checks": checks},
                            status_code=200 if healthy else 503)
    if any(path == prefix or path.startswith(prefix + "/")
           for prefix in ("/api/experiments", "/api/runs", "/api/jobs", "/ws")):
        return JSONResponse({"detail": "Saved experiments and background jobs require the persistent QuantumLab backend."},
                            status_code=503)
    return await call_next(request)

app.mount("/", laboratory)
