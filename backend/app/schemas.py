from typing import Literal, Optional
from pydantic import BaseModel, Field


Priority = Literal["standard", "elderly", "pwd", "emergency"]
TokenStatus = Literal["waiting", "serving", "completed", "cancelled", "no-show"]
CounterStatus = Literal["open", "paused"]


class DepartmentSchema(BaseModel):
    id: str
    name: str
    prefix: str
    avgMins: float


class CounterSchema(BaseModel):
    id: str
    name: str
    status: CounterStatus
    currentToken: str
    queueCount: int
    avgMins: float


class ServiceCentreSchema(BaseModel):
    id: str
    name: str
    category: str
    address: str
    distanceKm: float
    lat: float
    lng: float
    crowdLevel: str
    avgServiceMins: float
    departments: list[DepartmentSchema] = Field(default_factory=list)
    counters: list[CounterSchema] = Field(default_factory=list)


class QueueTokenSchema(BaseModel):
    id: str
    tokenNumber: str
    centreId: str
    centreName: str
    department: str
    counterId: str
    visitorName: str
    priority: Priority = "standard"
    status: TokenStatus = "waiting"
    noShowRisk: float = 0.1
    bookedAt: str
    peopleAhead: Optional[int] = None
    estMinWait: Optional[int] = None
    estMaxWait: Optional[int] = None
    confidence: Optional[int] = None
    isWalkIn: bool = False
    userUid: Optional[str] = None


class SmsLogSchema(BaseModel):
    id: str
    time: str
    to: str
    message: str


class PredictRequest(BaseModel):
    centreId: str
    priority: Priority = "standard"
    hour: Optional[int] = None


class PredictionResponse(BaseModel):
    minWait: int
    maxWait: int
    midWait: int
    confidence: int
    recommendedCounter: CounterSchema
    peopleAhead: int
    noShowRisk: float
    model: str = "RandomForestRegressor+LogisticRegression"


class BookTokenRequest(BaseModel):
    centreId: str
    departmentId: str
    visitorName: Optional[str] = None
    priority: Priority = "standard"
    isWalkIn: bool = False


class AdvanceCounterRequest(BaseModel):
    outcome: Literal["completed", "no-show"] = "completed"


class PeakHourPoint(BaseModel):
    hour: str
    hospital: int
    bank: int
    ration: int
    label: str


class AnalyticsResponse(BaseModel):
    modelAccuracy: str
    avgErrorMins: str
    noShowsPrevented: int
    avgWaitSavedMins: int
    peakHourForecast: list[PeakHourPoint]
    modelInfo: str


class BootstrapResponse(BaseModel):
    centres: list[ServiceCentreSchema]
    tokens: list[QueueTokenSchema]
    smsLog: list[SmsLogSchema]
    analytics: AnalyticsResponse
    dbMode: str
    authMode: str
