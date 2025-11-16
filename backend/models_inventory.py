"""
نماذج بيانات إدارة المخزون
Inventory Management Models
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class InventoryMovement(BaseModel):
    """
    حركة المخزون
    Inventory Movement
    """
    id: Optional[str] = None
    productId: str
    productName: str
    movementType: str  # addition, subtraction, adjustment, sale, purchase, return
    quantity: float
    quantityBefore: float
    quantityAfter: float
    date: str
    reason: str
    referenceType: Optional[str] = None  # invoice, purchase_order, adjustment, sale
    referenceId: Optional[str] = None
    notes: Optional[str] = None
    createdBy: str
    createdAt: Optional[str] = None


class StockAdjustment(BaseModel):
    """
    تسوية المخزون
    Stock Adjustment
    """
    productId: str
    actualQuantity: float
    systemQuantity: float
    difference: float
    reason: str
    notes: Optional[str] = None
    adjustedBy: str


class InventoryAlert(BaseModel):
    """
    تنبيه المخزون
    Inventory Alert
    """
    id: Optional[str] = None
    productId: str
    productName: str
    alertType: str  # low_stock, out_of_stock, overstocked
    currentQuantity: float
    minimumQuantity: Optional[float] = None
    message: str
    status: str  # active, resolved, ignored
    createdAt: Optional[str] = None
    resolvedAt: Optional[str] = None


class InventoryCount(BaseModel):
    """
    جرد المخزون
    Physical Inventory Count
    """
    id: Optional[str] = None
    countDate: str
    countedBy: str
    status: str  # in_progress, completed, cancelled
    totalItems: int
    itemsCounted: int
    discrepanciesFound: int
    notes: Optional[str] = None
    items: List[dict] = []
    createdAt: Optional[str] = None
    completedAt: Optional[str] = None


class InventoryCountItem(BaseModel):
    """
    عنصر في الجرد
    Inventory Count Item
    """
    productId: str
    productName: str
    systemQuantity: float
    countedQuantity: Optional[float] = None
    difference: Optional[float] = None
    notes: Optional[str] = None
    status: str  # pending, counted, discrepancy
