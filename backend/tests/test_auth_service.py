from models.schemas import RegisterRequest, LoginRequest
from models.tables import Users
from utils.password_handler import Security


class TestAuthService:

    async def test_register_success(self, auth_service, mock_auth_repo):

        mock_auth_repo.get_by_username.return_value = None
        mock_auth_repo.insert.return_value = Users(
            id=1,
            user_name="testuser01",
            password="hashed_password"
        )

        data = RegisterRequest(
            user_name="testuser01",
            password="securepassword1234567"
        )

        result = await auth_service.register(data)

        assert result.access_token is not None
        assert result.token_type == "bearer"

    async def test_login_success(self, auth_service, mock_auth_repo):

        hashed = Security.hash_password("securepassword1234567")

        mock_auth_repo.get_by_username.return_value = Users(
            id=1,
            user_name="testuser01",
            password=hashed
        )

        data = LoginRequest(
            user_name="testuser01",
            password="securepassword1234567"
        )

        result = await auth_service.login(data)

        assert result.access_token is not None
        assert result.token_type == "bearer"