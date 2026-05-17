# main.py
from contextlib import asynccontextmanager
from fastapi import FastAPI
from config.init_db import setup_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    
    await setup_database()
    
    yield

app = FastAPI(lifespan=lifespan)

