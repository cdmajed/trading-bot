from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from models import Customer, CustomerCreate, CustomerUpdate
from typing import List
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/customers', tags=['customers'])

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_customers(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        customers = await db.customers.find().to_list(1000)
        # Convert ObjectId to string for JSON serialization
        for customer in customers:
            if '_id' in customer:
                customer['_id'] = str(customer['_id'])
        return {'customers': customers}
    except Exception as e:
        logger.error(f"Error fetching customers: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_customer(customer: CustomerCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        customer_obj = Customer(**customer.dict())
        result = await db.customers.insert_one(customer_obj.dict())
        customer_dict = customer_obj.dict()
        customer_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'customer': customer_dict}
    except Exception as e:
        logger.error(f"Error creating customer: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{customer_id}', response_model=dict)
async def update_customer(customer_id: str, customer_update: CustomerUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in customer_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.customers.update_one(
            {'id': customer_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Customer not found')
        
        updated_customer = await db.customers.find_one({'id': customer_id})
        if '_id' in updated_customer:
            updated_customer['_id'] = str(updated_customer['_id'])
        
        return {'success': True, 'customer': updated_customer}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating customer: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{customer_id}', response_model=dict)
async def delete_customer(customer_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.customers.delete_one({'id': customer_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Customer not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting customer: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Customer Detailed Report ============

@router.get('/{customer_id}/detailed-report', response_model=dict)
async def get_customer_detailed_report(customer_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    تقرير مفصل شامل للعميل
    Comprehensive detailed report for a customer
    """
    try:
        # جلب بيانات العميل
        customer = await db.customers.find_one({'id': customer_id}, {'_id': 0})
        if not customer:
            raise HTTPException(status_code=404, detail='العميل غير موجود')
        
        # جلب جميع الفواتير
        invoices = await db.invoices.find(
            {'customer': customer.get('name', '')},
            {'_id': 0}
        ).sort('date', -1).to_list(10000)
        
        # جلب جميع مبيعات الوقود (إذا كان عميل آجل)
        fuel_sales = []
        if customer.get('customerType') == 'credit':
            fuel_sales = await db.fuel_sales.find(
                {'customerId': customer_id},
                {'_id': 0}
            ).sort('date', -1).to_list(10000)
        
        # حساب الإحصائيات
        total_invoices_amount = sum(inv.get('total', 0) for inv in invoices)
        total_fuel_sales_amount = sum(sale.get('totalAmount', 0) for sale in fuel_sales)
        total_purchases = total_invoices_amount + total_fuel_sales_amount
        
        # حساب المدفوعات (الفواتير المدفوعة)
        paid_invoices = [inv for inv in invoices if inv.get('status') == 'paid']
        total_paid = sum(inv.get('total', 0) for inv in paid_invoices)
        
        # الرصيد الحالي
        current_balance = customer.get('currentBalance', 0)
        
        # تجميع المبيعات حسب الشهر
        from datetime import datetime
        sales_by_month = {}
        for sale in fuel_sales:
            try:
                sale_date = sale.get('date', '')
                if sale_date:
                    month_key = sale_date[:7]  # YYYY-MM
                    if month_key not in sales_by_month:
                        sales_by_month[month_key] = {
                            'count': 0,
                            'total': 0,
                            'quantity': 0
                        }
                    sales_by_month[month_key]['count'] += 1
                    sales_by_month[month_key]['total'] += sale.get('totalAmount', 0)
                    sales_by_month[month_key]['quantity'] += sale.get('quantity', 0)
            except:
                pass
        
        # آخر 10 معاملات
        all_transactions = []
        
        # إضافة الفواتير
        for inv in invoices[:10]:
            all_transactions.append({
                'type': 'invoice',
                'date': inv.get('date', ''),
                'number': inv.get('invoiceNumber', ''),
                'amount': inv.get('total', 0),
                'status': inv.get('status', 'pending'),
                'description': 'فاتورة'
            })
        
        # إضافة مبيعات الوقود
        for sale in fuel_sales[:10]:
            all_transactions.append({
                'type': 'fuel_sale',
                'date': sale.get('date', ''),
                'number': sale.get('saleNumber', ''),
                'amount': sale.get('totalAmount', 0),
                'quantity': sale.get('quantity', 0),
                'paymentMethod': sale.get('paymentMethod', ''),
                'description': f"بيع وقود - {sale.get('quantity', 0)} لتر"
            })
        
        # ترتيب المعاملات حسب التاريخ
        all_transactions.sort(key=lambda x: x.get('date', ''), reverse=True)
        
        return {
            'customer': customer,
            'statistics': {
                'totalInvoices': len(invoices),
                'totalFuelSales': len(fuel_sales),
                'totalPurchases': total_purchases,
                'totalPaid': total_paid,
                'currentBalance': current_balance,
                'creditLimit': customer.get('creditLimit', 0),
                'availableCredit': customer.get('creditLimit', 0) - current_balance
            },
            'invoices': invoices,
            'fuelSales': fuel_sales,
            'recentTransactions': all_transactions[:20],
            'salesByMonth': sales_by_month
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting customer detailed report: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب تقرير العميل: {str(e)}")

