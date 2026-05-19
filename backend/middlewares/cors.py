from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config.settings import settings

# ALLOWED_ORIGINS is stored as a comma-separated string in the environment.
# It is split here so CORSMiddleware receives the list it expects.
# Example: "http://localhost:8080,http://127.0.0.1:8080"
_ALLOWED_ORIGINS = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",")]


def register_cors(app: FastAPI) -> None:
    """Attach CORS middleware to the FastAPI application.

    Only the origins listed in ALLOWED_ORIGINS are permitted. Credentials
    (Authorization header) are allowed so JWT tokens can be sent cross-origin.
    """
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
        max_age=600,
    )
