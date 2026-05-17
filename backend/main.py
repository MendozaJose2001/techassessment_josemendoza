from contextlib import asynccontextmanager
from fastapi import FastAPI
from config.init_db import setup_database
from routes.auth_routes import router as auth_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await setup_database()
    yield


app = FastAPI(lifespan=lifespan)

app.include_router(auth_router)