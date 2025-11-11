from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
import uuid

# User Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    password: str
    role: str = 'user'
    company: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Customer Models
class Customer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    balance: float = 0.0
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    balance: float = 0.0
    status: str = 'active'

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    balance: Optional[float] = None
    status: Optional[str] = None

# Supplier Models
class Supplier(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    balance: float = 0.0
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class SupplierCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    balance: float = 0.0
    status: str = 'active'

class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    balance: Optional[float] = None
    status: Optional[str] = None

# Product Models
class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    sku: str
    category: str
    quantity: int = 0
    price: float
    cost: float
    minStock: int = 5
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class ProductCreate(BaseModel):
    name: str
    sku: str
    category: str
    quantity: int = 0
    price: float
    cost: float
    minStock: int = 5

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[int] = None
    price: Optional[float] = None
    cost: Optional[float] = None
    minStock: Optional[int] = None

# Invoice Models
class InvoiceItem(BaseModel):
    product: str
    quantity: int
    price: float

class Invoice(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    invoiceNumber: str
    type: str  # 'sale' or 'purchase'
    customer: str
    date: str
    items: List[InvoiceItem]
    total: float
    status: str = 'pending'  # 'paid' or 'pending'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class InvoiceCreate(BaseModel):
    type: str
    customer: str
    date: str
    items: List[InvoiceItem]
    total: float
    status: str = 'pending'

class InvoiceStatusUpdate(BaseModel):
    status: str

# Activity Model
class Activity(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str
    description: str
    time: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
