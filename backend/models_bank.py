"""
نماذج بيانات الحسابات البنكية
Bank Accounts Data Models
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid


class BankAccount(BaseModel):
    """حساب بنكي - Bank Account"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company: str  # المنشأة
    bankName: str  # اسم البنك (مثل: الراجحي، الأهلي)
    accountNumber: str  # رقم الحساب
    accountName: str  # اسم الحساب
    iban: Optional[str] = None  # رقم الآيبان
    branch: Optional[str] = None  # الفرع
    initialBalance: float = 0  # الرصيد الافتتاحي
    currentBalance: float = 0  # الرصيد الحالي
    currency: str = "SAR"  # العملة
    accountType: str = "checking"  # نوع الحساب (checking, savings, business)
    status: str = "active"  # الحالة (active, inactive, closed)
    notes: Optional[str] = None  # ملاحظات
    createdAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class BankTransfer(BaseModel):
    """ترحيل مبيعات الشبكة للبنك - Card Sales Bank Transfer"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company: str  # المنشأة
    bankAccountId: str  # رقم الحساب البنكي
    transferDate: str  # تاريخ الترحيل
    amount: float  # المبلغ المرحل
    salesPeriodStart: str  # بداية فترة المبيعات
    salesPeriodEnd: str  # نهاية فترة المبيعات
    referenceNumber: Optional[str] = None  # رقم مرجعي من البنك
    actualAmount: Optional[float] = None  # المبلغ الفعلي المستلم (قد يختلف بسبب العمولات)
    bankFees: float = 0  # عمولة البنك/الشبكة
    status: str = "pending"  # pending, completed, cancelled
    notes: Optional[str] = None
    createdBy: str  # الموظف الذي سجل الترحيل
    createdAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class BankTransaction(BaseModel):
    """معاملة بنكية عامة - General Bank Transaction"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    bankAccountId: str  # الحساب البنكي
    company: str  # المنشأة
    transactionDate: str  # تاريخ المعاملة
    transactionType: str  # deposit, withdrawal, transfer, fee, card_sales
    amount: float  # المبلغ
    description: str  # الوصف
    referenceNumber: Optional[str] = None  # رقم مرجعي
    relatedTransferId: Optional[str] = None  # معرف الترحيل المرتبط (للربط بين المعاملات)
    balanceAfter: float  # الرصيد بعد المعاملة
    createdBy: str  # الموظف
    createdAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class BankAccountCreate(BaseModel):
    company: str
    bankName: str
    accountNumber: str
    accountName: str
    iban: Optional[str] = None
    branch: Optional[str] = None
    initialBalance: float = 0
    currency: str = "SAR"
    accountType: str = "checking"
    notes: Optional[str] = None


class BankAccountUpdate(BaseModel):
    bankName: Optional[str] = None
    accountNumber: Optional[str] = None
    accountName: Optional[str] = None
    iban: Optional[str] = None
    branch: Optional[str] = None
    currency: Optional[str] = None
    accountType: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class BankTransferCreate(BaseModel):
    company: str
    bankAccountId: str
    transferDate: str
    amount: float
    salesPeriodStart: str
    salesPeriodEnd: str
    referenceNumber: Optional[str] = None
    actualAmount: Optional[float] = None
    bankFees: float = 0
    notes: Optional[str] = None
    createdBy: str


class BankTransferUpdate(BaseModel):
    transferDate: Optional[str] = None
    amount: Optional[float] = None
    referenceNumber: Optional[str] = None
    actualAmount: Optional[float] = None
    bankFees: Optional[float] = None
    status: Optional[str] = None
    notes: Optional[str] = None
