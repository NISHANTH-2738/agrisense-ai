from pydantic import BaseModel, ConfigDict


class DeviceCreate(BaseModel):
    name: str
    device_type: str
    location: str
    status: str


class DeviceResponse(DeviceCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)