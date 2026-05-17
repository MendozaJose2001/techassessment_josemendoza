from uuid import uuid4
from models.schemas import CreateRecord
from models.tables import Flowers


class TestUserService:
    async def test_create_record_success(
        self, user_service, mock_user_repo, mock_classifier
    ):

        public_id = uuid4()
        mock_user_repo.insert_flower.return_value = Flowers(
            id=1,
            public_id=public_id,
            user_id=1,
            sepal_length=5.1,
            sepal_width=3.5,
            petal_length=1.4,
            petal_width=0.2,
            iris_type="setosa",
        )

        data = CreateRecord(
            sepal_length=5.1, sepal_width=3.5, petal_length=1.4, petal_width=0.2
        )

        result = await user_service.create_record(data, "testuser01", mock_classifier)

        assert result.public_id == public_id
        assert result.iris_type == "setosa"
        mock_classifier.predict.assert_called_once()

    async def test_get_records_success(self, user_service, mock_user_repo):

        public_id = uuid4()
        mock_user_repo.get_records.return_value = (
            [
                Flowers(
                    id=1,
                    public_id=public_id,
                    user_id=1,
                    sepal_length=5.1,
                    sepal_width=3.5,
                    petal_length=1.4,
                    petal_width=0.2,
                    iris_type="setosa",
                )
            ],
            1,
        )

        result = await user_service.get_records("testuser01", page=1)

        assert result.page == 1
        assert result.total_pages == 1
        assert len(result.records) == 1
        assert result.filter_applied is None

    async def test_update_record_success(
        self, user_service, mock_user_repo, mock_classifier
    ):

        public_id = uuid4()
        mock_user_repo.update_record.return_value = Flowers(
            id=1,
            public_id=public_id,
            user_id=1,
            sepal_length=6.0,
            sepal_width=2.9,
            petal_length=4.5,
            petal_width=1.5,
            iris_type="versicolor",
        )
        mock_classifier.predict.return_value = ["versicolor"]

        data = CreateRecord(
            sepal_length=6.0, sepal_width=2.9, petal_length=4.5, petal_width=1.5
        )

        result = await user_service.update_record(
            data, "testuser01", public_id, mock_classifier
        )

        assert result.public_id == public_id
        assert result.iris_type == "versicolor"
        mock_classifier.predict.assert_called_once()

    async def test_delete_record_success(self, user_service, mock_user_repo):

        mock_user_repo.delete_record.return_value = True

        result = await user_service.delete_record("testuser01", uuid4())

        assert result is None
        mock_user_repo.delete_record.assert_called_once()
