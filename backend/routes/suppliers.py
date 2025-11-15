from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from models import Supplier, SupplierCreate, SupplierUpdate
from typing import List
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/suppliers', tags=['suppliers'])

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_suppliers(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        suppliers = await db.suppliers.find().to_list(1000)
        for supplier in suppliers:
            if '_id' in supplier:
                supplier['_id'] = str(supplier['_id'])
        return {'suppliers': suppliers}
    except Exception as e:
        logger.error(f"Error fetching suppliers: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_supplier(supplier: SupplierCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        supplier_obj = Supplier(**supplier.dict())
        result = await db.suppliers.insert_one(supplier_obj.dict())
        supplier_dict = supplier_obj.dict()
        supplier_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'supplier': supplier_dict}
    except Exception as e:
        logger.error(f"Error creating supplier: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{supplier_id}', response_model=dict)
async def update_supplier(supplier_id: str, supplier_update: SupplierUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in supplier_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.suppliers.update_one(
            {'id': supplier_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Supplier not found')
        
        updated_supplier = await db.suppliers.find_one({'id': supplier_id})
        if '_id' in updated_supplier:
            updated_supplier['_id'] = str(updated_supplier['_id'])
        
        return {'success': True, 'supplier': updated_supplier}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating supplier: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{supplier_id}', response_model=dict)
async def delete_supplier(supplier_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.suppliers.delete_one({'id': supplier_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Supplier not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting supplier: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Supplier Detailed Report ============

@router.get('/{supplier_id}/detailed-report', response_model=dict)
async def get_supplier_detailed_report(supplier_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    تقرير مفصل شامل للمورد
    Comprehensive detailed report for a supplier
    """
    try:
        # جلب بيانات المورد
        supplier = await db.suppliers.find_one({'id': supplier_id}, {'_id': 0})
        if not supplier:
            raise HTTPException(status_code=404, detail='المورد غير موجود')
        
        # جلب جميع الفواتير من المورد (فواتير شراء)
        purchase_invoices = await db.invoices.find(
            {
                'type': 'purchase',
                '$or': [
                    {'customer': supplier.get('name', '')},
                    {'supplier': supplier.get('name', '')}
                ]
            },
            {'_id': 0}
        ).sort('date', -1).to_list(10000)
        
        # جلب عمليات تعبئة الخزانات (إذا كانت موجودة)
        tank_refills = await db.tank_refills.find(
            {'supplierId': supplier_id},
            {'_id': 0}
        ).sort('date', -1).to_list(10000) if 'tank_refills' in await db.list_collection_names() else []
        
        # حساب الإحصائيات
        total_purchases = sum(inv.get('total', 0) for inv in purchase_invoices)
        total_refills = sum(refill.get('cost', 0) for refill in tank_refills)
        total_spent = total_purchases + total_refills
        
        # حساب المدفوعات
        paid_invoices = [inv for inv in purchase_invoices if inv.get('status') == 'paid']
        total_paid = sum(inv.get('total', 0) for inv in paid_invoices)
        
        # الرصيد الحالي (المستحق للمورد)
        current_balance = supplier.get('balance', 0)
        
        # تجميع المشتريات حسب الشهر
        purchases_by_month = {}
        for inv in purchase_invoices:
            try:
                inv_date = inv.get('date', '')
                if inv_date:
                    month_key = inv_date[:7]  # YYYY-MM
                    if month_key not in purchases_by_month:
                        purchases_by_month[month_key] = {
                            'count': 0,
                            'total': 0
                        }
                    purchases_by_month[month_key]['count'] += 1
                    purchases_by_month[month_key]['total'] += inv.get('total', 0)
            except:
                pass
        
        # آخر المعاملات
        all_transactions = []
        
        # إضافة الفواتير
        for inv in purchase_invoices[:20]:
            all_transactions.append({
                'type': 'purchase_invoice',
                'date': inv.get('date', ''),
                'number': inv.get('invoiceNumber', ''),
                'amount': inv.get('total', 0),
                'status': inv.get('status', 'pending'),
                'description': 'فاتورة شراء'
            })
        
        # إضافة عمليات التعبئة
        for refill in tank_refills[:20]:
            all_transactions.append({
                'type': 'tank_refill',
                'date': refill.get('date', ''),
                'amount': refill.get('cost', 0),
                'quantity': refill.get('quantity', 0),
                'description': f"تعبئة خزان - {refill.get('quantity', 0)} لتر"
            })
        
        # ترتيب المعاملات حسب التاريخ
        all_transactions.sort(key=lambda x: x.get('date', ''), reverse=True)
        
        return {
            'supplier': supplier,
            'statistics': {
                'totalPurchaseInvoices': len(purchase_invoices),
                'totalRefills': len(tank_refills),
                'totalSpent': total_spent,
                'totalPaid': total_paid,
                'currentBalance': current_balance,
                'outstandingAmount': total_spent - total_paid
            },
            'purchaseInvoices': purchase_invoices,
            'tankRefills': tank_refills,
            'recentTransactions': all_transactions[:20],
            'purchasesByMonth': purchases_by_month
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting supplier detailed report: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب تقرير المورد: {str(e)}")
