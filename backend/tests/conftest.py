import pytest
from unittest.mock import AsyncMock
from ml.pipeline_manager import IrisClassifier
from repositories.auth_repository import AuthRepository
from repositories.user_repository import UserRepository
from services.auth_service import AuthService
from services.user_service import UserService


# ── Repositories ───────────────────────────────────────────────────────────


@pytest.fixture
def mock_auth_repo():
    return AsyncMock(spec=AuthRepository)


@pytest.fixture
def mock_user_repo():
    return AsyncMock(spec=UserRepository)


# ── Classifier ─────────────────────────────────────────────────────────────


@pytest.fixture
def mock_classifier():
    classifier = AsyncMock(spec=IrisClassifier)
    classifier.predict.return_value = ["setosa"]
    return classifier


# ── Services ───────────────────────────────────────────────────────────────


@pytest.fixture
def auth_service(mock_auth_repo):
    service = AuthService.__new__(AuthService)
    service._repo = mock_auth_repo
    return service


@pytest.fixture
def user_service(mock_user_repo):
    service = UserService.__new__(UserService)
    service._repo = mock_user_repo
    return service
