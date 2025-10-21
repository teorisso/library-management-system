"""
HTTP Basic Authentication for library API.
Credentials are read from environment variables.
"""
import os
import secrets
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials

security = HTTPBasic()


def get_admin_credentials() -> tuple[str, str]:
    """
    Get admin credentials from environment variables.
    Returns (username, password) tuple.
    """
    username = os.getenv("ADMIN_USER", "admin")
    password = os.getenv("ADMIN_PASSWORD", "secret")
    return username, password


def verify_credentials(credentials: HTTPBasicCredentials = Depends(security)) -> str:
    """
    Verify HTTP Basic credentials against environment variables.
    Returns username if valid, raises HTTPException if invalid.
    """
    admin_user, admin_pass = get_admin_credentials()

    # Use secrets.compare_digest to prevent timing attacks
    is_username_correct = secrets.compare_digest(
        credentials.username.encode("utf8"),
        admin_user.encode("utf8")
    )
    is_password_correct = secrets.compare_digest(
        credentials.password.encode("utf8"),
        admin_pass.encode("utf8")
    )

    if not (is_username_correct and is_password_correct):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Basic"},
        )

    return credentials.username
