from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from ml.pipeline_manager import IrisClassifier
from models.schemas import HealthResponse


class HealthService:

    def __init__(self, session: AsyncSession, classifier: IrisClassifier) -> None:
        self._session = session
        self._classifier = classifier

    async def check(self) -> HealthResponse:

        try:
            await self._session.execute(text("SELECT 1"))
            db_status = "ok"
        except Exception:
            db_status = "degraded"

        classifier_status = "ok" if self._classifier.is_trained else "degraded"

        overall = "ok" if db_status == "ok" and classifier_status == "ok" else "degraded"

        return HealthResponse(
            status=overall,
            database=db_status,
            classifier=classifier_status
        )
    