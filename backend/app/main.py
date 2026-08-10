from fastapi import FastAPI

from app.api.device import router as device_router
from app.database.db import engine
from app.models.device import Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Atlas Control API")

app.include_router(device_router)


@app.get("/")
def root():
    return {"message": "agri-system" + " API Running"}