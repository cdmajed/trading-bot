"""
نماذج بيانات الرخص والسجلات
Licenses and Documents Models
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class License(BaseModel):
    """
    رخصة أو سجل
    License or Document
    """
    id: Optional[str] = None
    name: str
    nameEn: Optional[str] = None
    type: str  # commercial_register, license, permit, certificate, contract, insurance, other
    documentNumber: str
    issuingAuthority: str  # الجهة المصدرة
    issueDate: str
    expiryDate: str
    renewalPeriod: Optional[int] = None  # بالأشهر
    cost: Optional[float] = None
    notes: Optional[str] = None
    attachmentUrl: Optional[str] = None
    status: str  # active, expired, pending_renewal, cancelled
    alertDays: int = 60  # التنبيه قبل كم يوم
    responsiblePerson: Optional[str] = None
    company: Optional[str] = None
    createdBy: str
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None


class LicenseCreate(BaseModel):
    name: str
    nameEn: Optional[str] = None
    type: str
    documentNumber: str
    issuingAuthority: str
    issueDate: str
    expiryDate: str
    renewalPeriod: Optional[int] = None
    cost: Optional[float] = None
    notes: Optional[str] = None
    attachmentUrl: Optional[str] = None
    alertDays: int = 60
    responsiblePerson: Optional[str] = None
    company: Optional[str] = None
    createdBy: str


class LicenseUpdate(BaseModel):
    name: Optional[str] = None
    nameEn: Optional[str] = None
    type: Optional[str] = None
    documentNumber: Optional[str] = None
    issuingAuthority: Optional[str] = None
    issueDate: Optional[str] = None
    expiryDate: Optional[str] = None
    renewalPeriod: Optional[int] = None
    cost: Optional[float] = None
    notes: Optional[str] = None
    attachmentUrl: Optional[str] = None
    status: Optional[str] = None
    alertDays: Optional[int] = None
    responsiblePerson: Optional[str] = None


class LicenseRenewal(BaseModel):
    """
    تجديد رخصة
    License Renewal
    """
    licenseId: str
    newExpiryDate: str
    renewalCost: float
    renewalDate: str
    notes: Optional[str] = None
    renewedBy: str
