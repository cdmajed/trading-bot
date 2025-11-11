from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/dashboard', tags=['dashboard'])

async def get_db():
    from server import db
    return db

@router.get('/stats', response_model=dict)
async def get_dashboard_stats(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Get customers count
        customers_count = await db.customers.count_documents({})
        
        # Get suppliers count
        suppliers_count = await db.suppliers.count_documents({})
        
        # Get products count
        products_count = await db.products.count_documents({})
        
        # Get pending invoices count
        pending_invoices = await db.invoices.count_documents({'status': 'pending'})
        
        # Get low stock items
        products = await db.products.find().to_list(1000)
        low_stock_items = len([p for p in products if p.get('quantity', 0) < p.get('minStock', 5)])
        
        # Calculate revenue and expenses from invoices
        invoices = await db.invoices.find().to_list(1000)
        total_revenue = sum(inv.get('total', 0) for inv in invoices if inv.get('type') == 'sale' and inv.get('status') == 'paid')
        total_expenses = sum(inv.get('total', 0) for inv in invoices if inv.get('type') == 'purchase' and inv.get('status') == 'paid')
        net_profit = total_revenue - total_expenses
        
        return {
            'totalRevenue': total_revenue,
            'totalExpenses': total_expenses,
            'netProfit': net_profit,
            'customers': customers_count,
            'suppliers': suppliers_count,
            'products': products_count,
            'pendingInvoices': pending_invoices,
            'lowStockItems': low_stock_items
        }
    except Exception as e:
        logger.error(f"Error fetching dashboard stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/chart', response_model=dict)
async def get_chart_data(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        months_ar = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو']
        
        # Get invoices
        invoices = await db.invoices.find().to_list(1000)
        
        # Calculate monthly revenue and expenses
        revenue_data = []
        expenses_data = []
        
        for i, month in enumerate(months_ar):
            # Filter invoices for this month (simplified)
            month_revenue = sum(inv.get('total', 0) for inv in invoices if inv.get('type') == 'sale')  / 6
            month_expenses = sum(inv.get('total', 0) for inv in invoices if inv.get('type') == 'purchase') / 6
            
            revenue_data.append({'month': month, 'value': round(month_revenue, 2)})
            expenses_data.append({'month': month, 'value': round(month_expenses, 2)})
        
        return {
            'revenue': revenue_data,
            'expenses': expenses_data
        }
    except Exception as e:
        logger.error(f"Error fetching chart data: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/activities', response_model=dict)
async def get_recent_activities(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Get recent invoices
        invoices = await db.invoices.find().sort('createdAt', -1).limit(5).to_list(5)
        
        activities = []
        for inv in invoices:
            activities.append({
                'id': inv['id'],
                'type': 'invoice',
                'description': f"فاتورة {'\u0645\u0628\u064a\u0639\u0627\u062a' if inv.get('type') == 'sale' else '\u0645\u0634\u062a\u0631\u064a\u0627\u062a'} \u062c\u062f\u064a\u062f\u0629 #{inv.get('invoiceNumber')}",
                'time': 'منذ 5 دقائق'
            })
        
        return {'activities': activities}
    except Exception as e:
        logger.error(f"Error fetching activities: {e}")
        raise HTTPException(status_code=500, detail=str(e))
