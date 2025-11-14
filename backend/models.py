from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime
import uuid

# User Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    username: str
    email: EmailStr
    password: str
    role: str = 'user'
    company: str
    permissions: List[str] = []  # قائمة الصلاحيات المخصصة
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class UserLogin(BaseModel):
    username: str
    password: str

# Customer Models
class Customer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    customerType: str = 'cash'  # 'cash' or 'credit'
    creditLimit: float = 0.0  # للعملاء الآجل فقط
    currentBalance: float = 0.0  # المبلغ المستحق على العميل
    balance: float = 0.0
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    customerType: str = 'cash'
    creditLimit: float = 0.0
    currentBalance: float = 0.0
    balance: float = 0.0
    status: str = 'active'

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    customerType: Optional[str] = None
    creditLimit: Optional[float] = None
    currentBalance: Optional[float] = None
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
    minStock: int = 0
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class ProductCreate(BaseModel):
    name: str
    sku: str
    category: str
    quantity: int = 0
    price: float
    cost: float
    minStock: int = 0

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
    type: str
    customer: str
    date: str
    total: float
    tax: float = 0.0
    status: str = 'pending'
    items: List[InvoiceItem]
    barcode: Optional[str] = None
    qrCode: Optional[str] = None
    zatcaUUID: Optional[str] = None
    zatcaHash: Optional[str] = None
    zatcaStatus: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class InvoiceCreate(BaseModel):
    type: str
    customer: str
    date: str
    items: List[InvoiceItem]

class InvoiceStatusUpdate(BaseModel):
    status: str

# Employee Models
class Employee(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    position: str
    department: str
    salary: float
    hireDate: str
    status: str = 'active'
    roleId: Optional[str] = None
    companyId: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class EmployeeCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    position: str
    department: str
    salary: float
    hireDate: str
    status: str = 'active'
    roleId: Optional[str] = None
    companyId: Optional[str] = None

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    salary: Optional[float] = None
    hireDate: Optional[str] = None
    status: Optional[str] = None
    roleId: Optional[str] = None
    companyId: Optional[str] = None

# Asset Models
class Asset(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str
    purchaseDate: str
    purchasePrice: float
    currentValue: float
    depreciation: float
    location: str
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class AssetCreate(BaseModel):
    name: str
    category: str
    purchaseDate: str
    purchasePrice: float
    currentValue: float
    depreciation: float
    location: str
    status: str = 'active'

class AssetUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    purchaseDate: Optional[str] = None
    purchasePrice: Optional[float] = None
    currentValue: Optional[float] = None
    depreciation: Optional[float] = None
    location: Optional[str] = None
    status: Optional[str] = None

# Accounting Models
class Account(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str
    name: str
    nameEn: str
    type: str
    parentId: Optional[str] = None
    balance: float = 0.0
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class AccountCreate(BaseModel):
    code: str
    name: str
    nameEn: str
    type: str
    parentId: Optional[str] = None
    balance: float = 0.0
    status: str = 'active'

class JournalEntryLine(BaseModel):
    accountId: str
    accountName: str
    debit: float = 0.0
    credit: float = 0.0

class JournalEntry(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    entryNumber: str
    date: str
    description: str
    lines: List[JournalEntryLine]
    status: str = 'draft'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class JournalEntryCreate(BaseModel):
    entryNumber: str
    date: str
    description: str
    lines: List[JournalEntryLine]

# Role Models
class Permission(BaseModel):
    module: str
    canView: bool = False
    canAdd: bool = False
    canEdit: bool = False
    canDelete: bool = False

class Role(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    nameEn: str
    description: str
    permissions: List[Permission]
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class RoleCreate(BaseModel):
    name: str
    nameEn: str
    description: str
    permissions: List[Permission]
    status: str = 'active'

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    nameEn: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[List[Permission]] = None
    status: Optional[str] = None

# Company Models
class Company(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    nameEn: str
    logo: Optional[str] = None
    commercialRegister: str
    taxNumber: str
    email: EmailStr
    phone: str
    address: str
    city: str
    country: str
    zatcaIntegrated: bool = False
    zatcaConfig: Optional[dict] = None
    status: str = 'active'
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class CompanyCreate(BaseModel):
    name: str
    nameEn: str
    logo: Optional[str] = None
    commercialRegister: str
    taxNumber: str
    email: EmailStr
    phone: str
    address: str
    city: str
    country: str
    zatcaIntegrated: bool = False
    zatcaConfig: Optional[dict] = None
    status: str = 'active'

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    nameEn: Optional[str] = None
    logo: Optional[str] = None
    commercialRegister: Optional[str] = None
    taxNumber: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    zatcaIntegrated: Optional[bool] = None
    zatcaConfig: Optional[dict] = None
    status: Optional[str] = None
