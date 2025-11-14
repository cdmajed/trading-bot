from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from models_fuel import (
    FuelType, FuelTypeCreate,
    Tank, TankCreate, TankRefill,
    Pump, PumpCreate,
    Shift, ShiftCreate, ShiftClose,
    FuelSale, FuelSaleCreate
)
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/fuel', tags=['fuel_station'])

async def get_db():
    from server import db
    return db

# ============ Fuel Types ============

@router.get('/types', response_model=dict)
async def get_fuel_types(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        fuel_types = await db.fuel_types.find({}, {'_id': 0}).to_list(100)
        return {'fuelTypes': fuel_types}
    except Exception as e:
        logger.error(f"Error fetching fuel types: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/types', response_model=dict)
async def create_fuel_type(fuel_type: FuelTypeCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # حساب السعر والتكلفة للتوافق مع الكود القديم
        fuel_type_data = fuel_type.dict()
        fuel_type_data['price'] = fuel_type_data['sellingPrice']
        fuel_type_data['cost'] = fuel_type_data['purchasePrice']
        
        fuel_type_obj = FuelType(**fuel_type_data)
        await db.fuel_types.insert_one(fuel_type_obj.dict())
        return {'success': True, 'fuelType': fuel_type_obj.dict()}
    except Exception as e:
        logger.error(f"Error creating fuel type: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============ Tanks ============

@router.get('/tanks', response_model=dict)
async def get_tanks(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        tanks = await db.fuel_tanks.find({}, {'_id': 0}).to_list(100)
        
        # Enrich with fuel type info
        for tank in tanks:
            fuel_type = await db.fuel_types.find_one({'id': tank['fuelTypeId']}, {'_id': 0})
            if fuel_type:
                tank['fuelTypeName'] = fuel_type['name']
                tank['fuelTypeCode'] = fuel_type['code']
        
        return {'tanks': tanks}
    except Exception as e:
        logger.error(f"Error fetching tanks: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/tanks', response_model=dict)
async def create_tank(tank: TankCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        tank_obj = Tank(**tank.dict())
        await db.fuel_tanks.insert_one(tank_obj.dict())
        return {'success': True, 'tank': tank_obj.dict()}
    except Exception as e:
        logger.error(f"Error creating tank: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/tanks/{tank_id}', response_model=dict)
async def update_tank(tank_id: str, tank: TankCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        existing = await db.fuel_tanks.find_one({'id': tank_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='الخزان غير موجود')
        
        await db.fuel_tanks.update_one(
            {'id': tank_id},
            {'$set': tank.dict()}
        )
        return {'success': True, 'message': 'تم تحديث الخزان بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating tank: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/tanks/{tank_id}', response_model=dict)
async def delete_tank(tank_id: str, force: bool = False, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        existing = await db.fuel_tanks.find_one({'id': tank_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='الخزان غير موجود')
        
        # Check if tank is linked to any pumps (skip check if force=True for admin)
        if not force:
            pumps_count = await db.fuel_pumps.count_documents({'tankId': tank_id})
            if pumps_count > 0:
                raise HTTPException(status_code=400, detail='لا يمكن حذف خزان مرتبط بمضخات')
        
        await db.fuel_tanks.delete_one({'id': tank_id})
        return {'success': True, 'message': 'تم حذف الخزان بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting tank: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/tanks/refill', response_model=dict)
async def refill_tank(refill: TankRefill, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        tank = await db.fuel_tanks.find_one({'id': refill.tankId}, {'_id': 0})
        if not tank:
            raise HTTPException(status_code=404, detail='Tank not found')
        
        new_level = tank['currentLevel'] + refill.quantity
        if new_level > tank['capacity']:
            raise HTTPException(status_code=400, detail='يتجاوز سعة الخزان')
        
        # Update tank level
        await db.fuel_tanks.update_one(
            {'id': refill.tankId},
            {
                '$set': {
                    'currentLevel': new_level,
                    'lastFilled': datetime.utcnow().isoformat()
                }
            }
        )
        
        # Record refill transaction
        refill_record = {
            'id': str(uuid.uuid4()),
            'tankId': refill.tankId,
            'quantity': refill.quantity,
            'cost': refill.cost,
            'invoiceNumber': refill.invoiceNumber,
            'notes': refill.notes,
            'newLevel': new_level,
            'date': datetime.utcnow().strftime('%Y-%m-%d')
        }
        await db.tank_refills.insert_one(refill_record)
        
        return {'success': True, 'newLevel': new_level}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error refilling tank: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/purchases', response_model=dict)
async def get_purchases(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        refills = await db.tank_refills.find({}, {'_id': 0}).sort('date', -1).to_list(100)
        
        # Enrich with tank info
        for refill in refills:
            tank = await db.fuel_tanks.find_one({'id': refill['tankId']}, {'_id': 0})
            if tank:
                refill['tankName'] = tank['name']
        
        return {'refills': refills}
    except Exception as e:
        logger.error(f"Error fetching purchases: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/purchases/{purchase_id}', response_model=dict)
async def delete_purchase(purchase_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        existing = await db.tank_refills.find_one({'id': purchase_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='عملية الشراء غير موجودة')
        
        # Reverse the tank level update
        tank = await db.fuel_tanks.find_one({'id': existing['tankId']}, {'_id': 0})
        if tank:
            new_level = tank['currentLevel'] - existing['quantity']
            await db.fuel_tanks.update_one(
                {'id': existing['tankId']},
                {'$set': {'currentLevel': max(0, new_level)}}
            )
        
        await db.tank_refills.delete_one({'id': purchase_id})
        return {'success': True, 'message': 'تم حذف عملية الشراء وتم تحديث مستوى الخزان'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting purchase: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============ Pumps ============

@router.get('/pumps', response_model=dict)
async def get_pumps(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        pumps = await db.fuel_pumps.find({}, {'_id': 0}).to_list(100)
        
        # Enrich with fuel type and tank info
        for pump in pumps:
            fuel_type = await db.fuel_types.find_one({'id': pump['fuelTypeId']}, {'_id': 0})
            tank = await db.fuel_tanks.find_one({'id': pump['tankId']}, {'_id': 0})
            if fuel_type:
                pump['fuelTypeName'] = fuel_type['name']
                pump['fuelTypeCode'] = fuel_type['code']
            if tank:
                pump['tankName'] = tank['name']
        
        return {'pumps': pumps}
    except Exception as e:
        logger.error(f"Error fetching pumps: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/pumps', response_model=dict)
async def create_pump(pump: PumpCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        pump_obj = Pump(**pump.dict())
        await db.fuel_pumps.insert_one(pump_obj.dict())
        return {'success': True, 'pump': pump_obj.dict()}
    except Exception as e:
        logger.error(f"Error creating pump: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/pumps/{pump_id}', response_model=dict)
async def update_pump(pump_id: str, pump: PumpCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        existing = await db.fuel_pumps.find_one({'id': pump_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='المضخة غير موجودة')
        
        await db.fuel_pumps.update_one(
            {'id': pump_id},
            {'$set': pump.dict()}
        )
        return {'success': True, 'message': 'تم تحديث المضخة بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating pump: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/pumps/{pump_id}', response_model=dict)
async def delete_pump(pump_id: str, force: bool = False, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        existing = await db.fuel_pumps.find_one({'id': pump_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='المضخة غير موجودة')
        
        # Check if pump has any sales (skip check if force=True for admin)
        if not force:
            sales_count = await db.fuel_sales.count_documents({'pumpId': pump_id})
            if sales_count > 0:
                raise HTTPException(status_code=400, detail='لا يمكن حذف مضخة لديها مبيعات مسجلة')
        
        await db.fuel_pumps.delete_one({'id': pump_id})
        return {'success': True, 'message': 'تم حذف المضخة بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting pump: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============ Shifts ============

@router.get('/shifts', response_model=dict)
async def get_shifts(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        shifts = await db.fuel_shifts.find({}, {'_id': 0}).sort('createdAt', -1).to_list(100)
        
        # Enrich with employee name
        for shift in shifts:
            employee = await db.employees.find_one({'id': shift['employeeId']}, {'_id': 0})
            if employee:
                shift['employeeName'] = employee['name']
        
        return {'shifts': shifts}
    except Exception as e:
        logger.error(f"Error fetching shifts: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/shifts/current', response_model=dict)
async def get_current_shift(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        shift = await db.fuel_shifts.find_one({'status': 'open'}, {'_id': 0})
        if shift:
            employee = await db.employees.find_one({'id': shift['employeeId']}, {'_id': 0})
            if employee:
                shift['employeeName'] = employee['name']
        return {'shift': shift}
    except Exception as e:
        logger.error(f"Error fetching current shift: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/shifts/open', response_model=dict)
async def open_shift(shift_data: ShiftCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Check if there's already an open shift
        existing = await db.fuel_shifts.find_one({'status': 'open'})
        if existing:
            raise HTTPException(status_code=400, detail='يوجد وردية مفتوحة بالفعل')
        
        # Generate shift number
        count = await db.fuel_shifts.count_documents({})
        shift_number = f"SH-{str(count + 1).zfill(5)}"
        
        shift = Shift(
            shiftNumber=shift_number,
            **shift_data.dict()
        )
        
        await db.fuel_shifts.insert_one(shift.dict())
        return {'success': True, 'shift': shift.dict()}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error opening shift: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/shifts/close', response_model=dict)
async def close_shift(close_data: ShiftClose, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        shift = await db.fuel_shifts.find_one({'id': close_data.shiftId}, {'_id': 0})
        if not shift:
            raise HTTPException(status_code=404, detail='Shift not found')
        
        if shift['status'] == 'closed':
            raise HTTPException(status_code=400, detail='الوردية مغلقة بالفعل')
        
        # Calculate sales for this shift
        sales = await db.fuel_sales.find({'shiftId': close_data.shiftId}, {'_id': 0}).to_list(1000)
        total_sales = sum(sale['totalAmount'] for sale in sales)
        total_liters = sum(sale['quantity'] for sale in sales)
        total_tax = sum(sale.get('taxAmount', 0) for sale in sales)
        
        # تقرير حسب نوع الوقود
        sales_by_fuel = {}
        for sale in sales:
            fuel_id = sale['fuelTypeId']
            if fuel_id not in sales_by_fuel:
                fuel_type = await db.fuel_types.find_one({'id': fuel_id}, {'_id': 0})
                sales_by_fuel[fuel_id] = {
                    'fuelTypeName': fuel_type['name'] if fuel_type else 'Unknown',
                    'totalQuantity': 0,
                    'totalAmount': 0,
                    'salesCount': 0
                }
            sales_by_fuel[fuel_id]['totalQuantity'] += sale['quantity']
            sales_by_fuel[fuel_id]['totalAmount'] += sale['totalAmount']
            sales_by_fuel[fuel_id]['salesCount'] += 1
        
        # تقرير حسب طريقة الدفع
        sales_by_payment = {
            'cash': {'amount': 0, 'count': 0},
            'card': {'amount': 0, 'count': 0},
            'credit': {'amount': 0, 'count': 0}
        }
        for sale in sales:
            payment_method = sale.get('paymentMethod', 'cash')
            sales_by_payment[payment_method]['amount'] += sale['totalAmount']
            sales_by_payment[payment_method]['count'] += 1
        
        # تقرير العملاء الآجل
        credit_customers = {}
        for sale in sales:
            if sale.get('paymentMethod') == 'credit' and sale.get('customerId'):
                customer_id = sale['customerId']
                if customer_id not in credit_customers:
                    credit_customers[customer_id] = {
                        'customerName': sale.get('customerName', 'Unknown'),
                        'totalAmount': 0,
                        'salesCount': 0
                    }
                credit_customers[customer_id]['totalAmount'] += sale['totalAmount']
                credit_customers[customer_id]['salesCount'] += 1
        
        # إنشاء التقرير المفصل
        detailed_report = {
            'totalSales': total_sales,
            'totalLiters': total_liters,
            'totalTax': total_tax,
            'salesByFuelType': list(sales_by_fuel.values()),
            'salesByPaymentMethod': sales_by_payment,
            'creditCustomers': list(credit_customers.values()),
            'totalSalesCount': len(sales)
        }
        
        await db.fuel_shifts.update_one(
            {'id': close_data.shiftId},
            {
                '$set': {
                    'status': 'closed',
                    'endDate': close_data.endDate,
                    'endTime': close_data.endTime,
                    'closingReadings': close_data.closingReadings,
                    'closingCash': close_data.closingCash,
                    'totalSales': total_sales,
                    'totalLiters': total_liters,
                    'detailedReport': detailed_report
                }
            }
        )
        
        return {
            'success': True,
            'report': detailed_report
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error closing shift: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============ Fuel Sales ============

@router.get('/sales', response_model=dict)
async def get_fuel_sales(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        sales = await db.fuel_sales.find({}, {'_id': 0}).sort('createdAt', -1).to_list(1000)
        
        # Enrich with details
        for sale in sales:
            pump = await db.fuel_pumps.find_one({'id': sale['pumpId']}, {'_id': 0})
            fuel_type = await db.fuel_types.find_one({'id': sale['fuelTypeId']}, {'_id': 0})
            if pump:
                sale['pumpName'] = pump['name']
            if fuel_type:
                sale['fuelTypeName'] = fuel_type['name']
        
        return {'sales': sales}
    except Exception as e:
        logger.error(f"Error fetching fuel sales: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/sales', response_model=dict)
async def create_fuel_sale(sale_data: FuelSaleCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # التحقق من العميل الآجل والحد الائتماني
        customer_name = None
        if sale_data.paymentMethod == 'credit':
            if not sale_data.customerId:
                raise HTTPException(status_code=400, detail='يجب اختيار عميل للمبيعات الآجلة')
            
            customer = await db.customers.find_one({'id': sale_data.customerId}, {'_id': 0})
            if not customer:
                raise HTTPException(status_code=404, detail='العميل غير موجود')
            
            if customer.get('customerType') != 'credit':
                raise HTTPException(status_code=400, detail='هذا العميل ليس عميل آجل')
            
            customer_name = customer['name']
            
            # حساب المبلغ الإجمالي
            total_amount = sale_data.quantity * sale_data.pricePerLiter
            
            # التحقق من الحد الائتماني
            current_balance = customer.get('currentBalance', 0.0)
            new_balance = current_balance + total_amount
            credit_limit = customer.get('creditLimit', 0.0)
            
            if new_balance > credit_limit:
                raise HTTPException(
                    status_code=400, 
                    detail=f'تجاوز الحد الائتماني! الرصيد الحالي: {current_balance:.2f} + المبلغ الجديد: {total_amount:.2f} = {new_balance:.2f} > الحد الائتماني: {credit_limit:.2f}'
                )
            
            # تحذير إذا اقترب من الحد (80%)
            if new_balance > (credit_limit * 0.8):
                logger.warning(f"Customer {customer_name} approaching credit limit: {new_balance}/{credit_limit}")
        
        # الحصول على نسبة الضريبة من نوع الوقود
        fuel_type = await db.fuel_types.find_one({'id': sale_data.fuelTypeId}, {'_id': 0})
        tax_rate = fuel_type.get('taxRate', 15.0) if fuel_type else 15.0
        
        # Generate sale number
        count = await db.fuel_sales.count_documents({})
        sale_number = f"FS-{str(count + 1).zfill(6)}"
        
        # Calculate total and tax
        total_amount = sale_data.quantity * sale_data.pricePerLiter
        # السعر شامل الضريبة، نحسب قيمة الضريبة
        tax_amount = total_amount - (total_amount / (1 + (tax_rate / 100)))
        
        now = datetime.utcnow()
        sale = FuelSale(
            saleNumber=sale_number,
            totalAmount=total_amount,
            taxAmount=tax_amount,
            customerName=customer_name,
            date=now.strftime('%Y-%m-%d'),
            time=now.strftime('%H:%M:%S'),
            **sale_data.dict()
        )
        
        await db.fuel_sales.insert_one(sale.dict())
        
        # تحديث رصيد العميل الآجل
        if sale_data.paymentMethod == 'credit' and sale_data.customerId:
            await db.customers.update_one(
                {'id': sale_data.customerId},
                {'$inc': {'currentBalance': total_amount}}
            )
        
        # Update tank level
        pump = await db.fuel_pumps.find_one({'id': sale_data.pumpId}, {'_id': 0})
        if pump:
            tank = await db.fuel_tanks.find_one({'id': pump['tankId']}, {'_id': 0})
            if tank:
                new_level = tank['currentLevel'] - sale_data.quantity
                await db.fuel_tanks.update_one(
                    {'id': pump['tankId']},
                    {'$set': {'currentLevel': max(0, new_level)}}
                )
        
        # Update pump reading
        await db.fuel_pumps.update_one(
            {'id': sale_data.pumpId},
            {'$set': {'currentReading': sale_data.meterReading}}
        )
        
        return {'success': True, 'sale': sale.dict()}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating fuel sale: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============ Customer Credit Report ============

@router.get('/customers/{customer_id}/report', response_model=dict)
async def get_customer_credit_report(customer_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        customer = await db.customers.find_one({'id': customer_id}, {'_id': 0})
        if not customer:
            raise HTTPException(status_code=404, detail='العميل غير موجود')
        
        # الحصول على جميع فواتير العميل
        sales = await db.fuel_sales.find(
            {'customerId': customer_id, 'paymentMethod': 'credit'}, 
            {'_id': 0}
        ).sort('date', -1).to_list(1000)
        
        # حساب الإحصائيات
        total_amount = sum(sale['totalAmount'] for sale in sales)
        total_count = len(sales)
        
        # إضافة تفاصيل نوع الوقود لكل فاتورة
        for sale in sales:
            fuel_type = await db.fuel_types.find_one({'id': sale['fuelTypeId']}, {'_id': 0})
            if fuel_type:
                sale['fuelTypeName'] = fuel_type['name']
        
        return {
            'customer': customer,
            'sales': sales,
            'summary': {
                'totalAmount': total_amount,
                'totalCount': total_count,
                'currentBalance': customer.get('currentBalance', 0),
                'creditLimit': customer.get('creditLimit', 0),
                'availableCredit': customer.get('creditLimit', 0) - customer.get('currentBalance', 0)
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting customer report: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============ Reports ============

@router.get('/reports/summary', response_model=dict)
async def get_sales_summary(start_date: str = None, end_date: str = None, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        query = {}
        if start_date and end_date:
            query['date'] = {'$gte': start_date, '$lte': end_date}
        
        sales = await db.fuel_sales.find(query, {'_id': 0}).to_list(10000)
        
        # Group by fuel type
        summary = {}
        for sale in sales:
            fuel_id = sale['fuelTypeId']
            if fuel_id not in summary:
                fuel_type = await db.fuel_types.find_one({'id': fuel_id}, {'_id': 0})
                summary[fuel_id] = {
                    'fuelTypeName': fuel_type['name'] if fuel_type else 'Unknown',
                    'totalQuantity': 0,
                    'totalAmount': 0,
                    'salesCount': 0
                }
            
            summary[fuel_id]['totalQuantity'] += sale['quantity']
            summary[fuel_id]['totalAmount'] += sale['totalAmount']
            summary[fuel_id]['salesCount'] += 1
        
        return {'summary': list(summary.values())}
    except Exception as e:
        logger.error(f"Error getting sales summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Cash & Credit Summary ============

@router.get('/financial/cash-summary', response_model=dict)
async def get_cash_summary(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    حساب إجمالي الكاش المتوفر من جميع الورديات
    Calculate total available cash from all shifts
    """
    try:
        # جلب جميع المبيعات النقدية (cash)
        cash_sales = await db.fuel_sales.find(
            {'paymentMethod': 'cash'},
            {'_id': 0}
        ).to_list(100000)
        
        # حساب إجمالي المبيعات النقدية
        total_cash_sales = sum(sale.get('totalAmount', 0) for sale in cash_sales)
        
        # جلب جميع الورديات المغلقة
        closed_shifts = await db.shifts.find(
            {'status': 'closed'},
            {'_id': 0}
        ).to_list(10000)
        
        # حساب الكاش من الورديات
        total_opening_cash = sum(shift.get('openingCash', 0) for shift in closed_shifts)
        total_closing_cash = sum(shift.get('closingCash', 0) for shift in closed_shifts)
        
        # جلب الورديات المفتوحة
        open_shifts = await db.shifts.find(
            {'status': 'open'},
            {'_id': 0}
        ).to_list(1000)
        
        open_shifts_cash = sum(shift.get('openingCash', 0) for shift in open_shifts)
        
        # حساب الكاش المتوفر
        # الطريقة: (إجمالي المبيعات النقدية) + (الكاش الافتتاحي للورديات المفتوحة)
        available_cash = total_cash_sales + open_shifts_cash
        
        return {
            'availableCash': available_cash,
            'totalCashSales': total_cash_sales,
            'openShiftsCount': len(open_shifts),
            'openShiftsCash': open_shifts_cash,
            'closedShiftsCount': len(closed_shifts),
            'totalOpeningCash': total_opening_cash,
            'totalClosingCash': total_closing_cash,
            'details': {
                'cashSalesCount': len(cash_sales),
                'openShifts': [
                    {
                        'id': shift['id'],
                        'shiftNumber': shift['shiftNumber'],
                        'employeeName': shift.get('employeeName', 'N/A'),
                        'openingCash': shift.get('openingCash', 0),
                        'startDate': shift['startDate']
                    } for shift in open_shifts
                ]
            }
        }
        
    except Exception as e:
        logger.error(f"Error calculating cash summary: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في حساب الكاش المتوفر: {str(e)}")


@router.get('/financial/credit-summary', response_model=dict)
async def get_credit_summary(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    حساب إجمالي المبيعات الآجلة (الديون) من جميع العملاء
    Calculate total credit sales (debts) from all customers
    """
    try:
        # جلب جميع العملاء الآجلين
        credit_customers = await db.customers.find(
            {'customerType': 'credit'},
            {'_id': 0}
        ).to_list(10000)
        
        # جلب جميع المبيعات الآجلة
        credit_sales = await db.fuel_sales.find(
            {'paymentMethod': 'credit'},
            {'_id': 0}
        ).to_list(100000)
        
        # تجميع المبيعات حسب العميل
        customer_debts = {}
        for sale in credit_sales:
            customer_id = sale.get('customerId')
            if customer_id:
                if customer_id not in customer_debts:
                    customer_debts[customer_id] = {
                        'customerId': customer_id,
                        'customerName': sale.get('customerName', 'N/A'),
                        'totalDebt': 0,
                        'salesCount': 0,
                        'salesDetails': []
                    }
                customer_debts[customer_id]['totalDebt'] += sale.get('totalAmount', 0)
                customer_debts[customer_id]['salesCount'] += 1
                customer_debts[customer_id]['salesDetails'].append({
                    'saleNumber': sale.get('saleNumber'),
                    'date': sale.get('date'),
                    'amount': sale.get('totalAmount'),
                    'quantity': sale.get('quantity')
                })
        
        # إضافة معلومات الحد الائتماني من جدول العملاء
        for customer in credit_customers:
            customer_id = customer['id']
            if customer_id in customer_debts:
                customer_debts[customer_id]['creditLimit'] = customer.get('creditLimit', 0)
                customer_debts[customer_id]['currentBalance'] = customer.get('currentBalance', 0)
                customer_debts[customer_id]['availableCredit'] = customer.get('creditLimit', 0) - customer.get('currentBalance', 0)
        
        # حساب الإجماليات
        total_debt = sum(debt['totalDebt'] for debt in customer_debts.values())
        total_customers_with_debt = len(customer_debts)
        
        # ترتيب العملاء حسب الدين (من الأكبر للأصغر)
        sorted_debts = sorted(
            customer_debts.values(),
            key=lambda x: x['totalDebt'],
            reverse=True
        )
        
        return {
            'totalDebt': total_debt,
            'totalCustomersWithDebt': total_customers_with_debt,
            'totalCreditSales': len(credit_sales),
            'customerDebts': sorted_debts,
            'summary': {
                'totalCreditCustomers': len(credit_customers),
                'customersWithActiveDe bt': total_customers_with_debt
            }
        }
        
    except Exception as e:
        logger.error(f"Error calculating credit summary: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في حساب الديون: {str(e)}")


@router.get('/financial/overview', response_model=dict)
async def get_financial_overview(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    نظرة عامة على الوضع المالي: الكاش + الآجل + البنوك
    Financial overview: Cash + Credit + Banks
    """
    try:
        # حساب الكاش
        cash_sales = await db.fuel_sales.find({'paymentMethod': 'cash'}, {'_id': 0}).to_list(100000)
        total_cash = sum(sale.get('totalAmount', 0) for sale in cash_sales)
        
        # حساب الآجل
        credit_sales = await db.fuel_sales.find({'paymentMethod': 'credit'}, {'_id': 0}).to_list(100000)
        total_credit = sum(sale.get('totalAmount', 0) for sale in credit_sales)
        
        # حساب الشبكة (البطاقة)
        card_sales = await db.fuel_sales.find({'paymentMethod': 'card'}, {'_id': 0}).to_list(100000)
        total_card = sum(sale.get('totalAmount', 0) for sale in card_sales)
        
        # حساب أرصدة البنوك
        bank_accounts = await db.bank_accounts.find({'status': 'active'}, {'_id': 0}).to_list(1000)
        total_bank_balance = sum(acc.get('currentBalance', 0) for acc in bank_accounts)
        
        # إجمالي المبيعات
        total_sales = total_cash + total_credit + total_card
        
        return {
            'totalSales': total_sales,
            'cash': {
                'amount': total_cash,
                'percentage': round((total_cash / total_sales * 100) if total_sales > 0 else 0, 2),
                'count': len(cash_sales)
            },
            'credit': {
                'amount': total_credit,
                'percentage': round((total_credit / total_sales * 100) if total_sales > 0 else 0, 2),
                'count': len(credit_sales)
            },
            'card': {
                'amount': total_card,
                'percentage': round((total_card / total_sales * 100) if total_sales > 0 else 0, 2),
                'count': len(card_sales)
            },
            'bankAccounts': {
                'totalBalance': total_bank_balance,
                'accountsCount': len(bank_accounts)
            },
            'liquidAssets': total_cash + total_bank_balance,
            'receivables': total_credit
        }
        
    except Exception as e:
        logger.error(f"Error calculating financial overview: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في حساب النظرة المالية: {str(e)}")

