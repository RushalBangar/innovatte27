from typing import Literal, Optional
from pydantic import BaseModel, Field


Priority = Literal["standard", "elderly", "pwd"]
TokenStatus = Literal["waiting", "serving", "completed", "cancelled", "no-show", "missed"]
CounterStatus = Literal["open", "paused"]


class DepartmentSchema(BaseModel):
    id: str
    name: str
    prefix: str
    avgMins: float
    available: bool = True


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
    active: bool = True
    walkInQuotaPct: int = 70
    crowdEmergency: bool = False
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
    priorityStatus: Literal["none", "pending", "approved"] = "none"
    checkedIn: bool = False
    checkInBeforeAhead: int = 10
    status: TokenStatus = "waiting"
    noShowRisk: float = 0.1
    bookedAt: str
    peopleAhead: Optional[int] = None
    estMinWait: Optional[int] = None
    estMaxWait: Optional[int] = None
    intervalCoveragePct: Optional[int] = None
    isWalkIn: bool = False
    userUid: Optional[str] = None
    servedAt: Optional[int] = None
    rating: Optional[int] = None
    missedCount: int = 0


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


class CreateCentreRequest(BaseModel):
    name: str
    category: str
    address: str
    avgServiceMins: float = 5
    departmentName: str = "General Service"
    prefix: str = "QL"


class UpdateCentreRequest(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    address: Optional[str] = None
    crowdLevel: Optional[str] = None
    avgServiceMins: Optional[float] = None
    walkInQuotaPct: Optional[int] = Field(default=None, ge=0, le=100)
    crowdEmergency: Optional[bool] = None
    active: Optional[bool] = None


class ApprovePriorityRequest(BaseModel):
    approved: bool


class CreateDepartmentRequest(BaseModel):
    name: str
    prefix: str
    avgMins: float = 5


class UpdateDepartmentRequest(BaseModel):
    name: Optional[str] = None
    avgMins: Optional[float] = None
    available: Optional[bool] = None


class CreateCounterRequest(BaseModel):
    name: str


class RateTokenRequest(BaseModel):
    rating: int = Field(ge=1, le=5)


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
    peakHourForecast: list[PeakHourPoint] = Field(default_factory=list)
    modelInfo: str = ""


class BootstrapResponse(BaseModel):
    centres: list[ServiceCentreSchema]
    tokens: list[QueueTokenSchema]
    smsLog: list[SmsLogSchema]
    analytics: AnalyticsResponse
    dbMode: str
    authMode: str
