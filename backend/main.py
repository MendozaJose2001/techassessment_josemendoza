from contextlib import asynccontextmanager
from fastapi import FastAPI
from config.init_db import setup_database
from ml.pipeline_manager import IrisClassifier

from routes.auth_routes import router as auth_router
from routes.user_routes import router as user_router
from routes.health_routes import router as health_router
from middlewares.cors import register_cors


@asynccontextmanager
async def lifespan(app: FastAPI):
    classifier = IrisClassifier()
    classifier.load()
    app.state.classifier = classifier
    await setup_database()
    yield


app = FastAPI(lifespan=lifespan)
register_cors(app)

app.include_router(auth_router)
app.include_router(user_router)
app.include_router(health_router)
