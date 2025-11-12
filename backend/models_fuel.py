from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

# Fuel Station Models

class FuelType(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str  # بنزين 91، بنزين 95، ديزل
    nameEn: str
    code: str  # 91, 95, D
    purchasePrice: float  # سعر الشراء (شامل الضريبة)
    sellingPrice: float  # سعر البيع (شامل الضريبة)
    taxRate: float = 15.0  # نسبة الضريبة (%)
    price: float  # السعر الحالي (للتوافق مع الكود القديم)
    cost: float  # التكلفة (للتوافق مع الكود القديم)
    color: str = "#000000"  # لون مميز للعرض
    active: bool = True
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class FuelTypeCreate(BaseModel):
    name: str
    nameEn: str
    code: str
    purchasePrice: float
    sellingPrice: float
    taxRate: float = 15.0
    color: str = "#000000"
    active: bool = True

class Tank(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str  # خزان 1، خزان 2
    fuelTypeId: str  # نوع الوقود
    capacity: float  # السعة الكلية (لتر)
    currentLevel: float  # المستوى الحالي (لتر)
    minLevel: float  # الحد الأدنى للتنبيه
    status: str = "active"  # active, maintenance, empty
    lastFilled: Optional[str] = None  # تاريخ آخر تعبئة
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class TankCreate(BaseModel):
    name: str
    fuelTypeId: str
    capacity: float
    currentLevel: float
    minLevel: float
    status: str = "active"

class TankRefill(BaseModel):
    tankId: str
    quantity: float  # كمية التعبئة
    cost: float  # تكلفة التعبئة
    invoiceNumber: Optional[str] = None
    notes: Optional[str] = None

class Pump(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str  # مضخة 1، مضخة 2
    pumpNumber: int  # رقم المضخة
    fuelTypeId: str  # نوع الوقود
    tankId: str  # الخزان المرتبط
    status: str = "active"  # active, maintenance, offline
    currentReading: float = 0.0  # القراءة الحالية للعداد
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class PumpCreate(BaseModel):
    name: str
    pumpNumber: int
    fuelTypeId: str
    tankId: str
    status: str = "active"
    currentReading: float = 0.0

class Shift(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    shiftNumber: str  # رقم الوردية
    employeeId: str  # الموظف المسؤول
    employeeName: Optional[str] = None
    startDate: str
    startTime: str
    endDate: Optional[str] = None
    endTime: Optional[str] = None
    status: str = "open"  # open, closed
    openingReadings: List[dict] = []  # قراءات العدادات عند الافتتاح
    closingReadings: Optional[List[dict]] = None  # قراءات العدادات عند الإغلاق
    openingCash: float = 0.0  # النقدية عند الافتتاح
    closingCash: Optional[float] = None  # النقدية عند الإغلاق
    totalSales: float = 0.0  # إجمالي المبيعات
    totalLiters: float = 0.0  # إجمالي اللترات المباعة
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class ShiftCreate(BaseModel):
    employeeId: str
    startDate: str
    startTime: str
    openingReadings: List[dict]
    openingCash: float = 0.0

class ShiftClose(BaseModel):
    shiftId: str
    endDate: str
    endTime: str
    closingReadings: List[dict]
    closingCash: float

class FuelSale(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    saleNumber: str
    shiftId: str  # الوردية
    pumpId: str  # المضخة
    fuelTypeId: str  # نوع الوقود
    quantity: float  # الكمية (لتر)
    pricePerLiter: float  # السعر لكل لتر (شامل الضريبة)
    totalAmount: float  # المبلغ الإجمالي (شامل الضريبة)
    taxAmount: float = 0.0  # قيمة الضريبة
    paymentMethod: str  # cash, card, credit (آجل)
    customerId: Optional[str] = None  # مطلوب للمبيعات بالآجل
    customerName: Optional[str] = None  # اسم العميل
    vehicleNumber: Optional[str] = None  # رقم المركبة
    meterReading: float  # قراءة العداد
    status: str = "completed"  # completed, pending
    date: str
    time: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class FuelSaleCreate(BaseModel):
    shiftId: str
    pumpId: str
    fuelTypeId: str
    quantity: float
    pricePerLiter: float
    paymentMethod: str = "cash"  # cash, card, credit
    customerId: Optional[str] = None
    vehicleNumber: Optional[str] = None
    meterReading: float
