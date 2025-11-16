"""
مسارات إدارة المخزون
Inventory Management Routes
"""

from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime, timezone
from typing import Optional, List
import logging
from uuid import uuid4

from models_inventory import (
    InventoryMovement, StockAdjustment, InventoryAlert,
    InventoryCount, InventoryCountItem
)

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])
logger = logging.getLogger(__name__)


async def get_db():
    from server import db
    return db


# ============ Inventory Overview ============

@router.get('/overview', response_model=dict)
async def get_inventory_overview(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    نظرة عامة على المخزون
    Inventory Overview
    """
    try:
        # جلب جميع المنتجات
        products = await db.products.find({}, {'_id': 0}).to_list(10000)
        
        # تصنيف المنتجات
        total_products = len(products)
        in_stock = 0
        low_stock = 0
        out_of_stock = 0
        total_value = 0
        
        low_stock_products = []
        out_of_stock_products = []
        
        for product in products:
            quantity = product.get('quantity', 0)
            price = product.get('price', 0)
            minimum_quantity = product.get('minimumQuantity', 10)
            
            total_value += quantity * price
            
            if quantity == 0:
                out_of_stock += 1
                out_of_stock_products.append(product)
            elif quantity <= minimum_quantity:
                low_stock += 1
                low_stock_products.append(product)
            else:
                in_stock += 1
        
        # جلب آخر الحركات
        recent_movements = await db.inventory_movements.find(
            {}, {'_id': 0}
        ).sort('createdAt', -1).limit(10).to_list(10)
        
        return {
            'summary': {
                'totalProducts': total_products,
                'inStock': in_stock,
                'lowStock': low_stock,
                'outOfStock': out_of_stock,
                'totalValue': total_value
            },
            'alerts': {
                'lowStockProducts': low_stock_products[:10],
                'outOfStockProducts': out_of_stock_products[:10]
            },
            'recentMovements': recent_movements
        }
        
    except Exception as e:
        logger.error(f"Error fetching inventory overview: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب نظرة المخزون: {str(e)}")


@router.get('/products', response_model=dict)
async def get_inventory_products(
    status: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    جلب المنتجات مع معلومات المخزون
    Get products with inventory information
    """
    try:
        query = {}
        
        # جلب المنتجات
        products = await db.products.find(query, {'_id': 0}).to_list(10000)
        
        # تصنيف المنتجات حسب الحالة
        result = []
        for product in products:
            quantity = product.get('quantity', 0)
            minimum_quantity = product.get('minimumQuantity', 10)
            
            # تحديد حالة المخزون
            if quantity == 0:
                stock_status = 'out_of_stock'
            elif quantity <= minimum_quantity:
                stock_status = 'low_stock'
            else:
                stock_status = 'in_stock'
            
            # تصفية حسب الحالة إذا كان مطلوب
            if status and stock_status != status:
                continue
            
            # تصفية حسب الفئة
            if category and product.get('category') != category:
                continue
            
            product['stockStatus'] = stock_status
            product['minimumQuantity'] = minimum_quantity
            result.append(product)
        
        return {
            'products': result,
            'total': len(result)
        }
        
    except Exception as e:
        logger.error(f"Error fetching inventory products: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Inventory Movements ============

@router.post('/movements', response_model=dict)
async def create_movement(movement: InventoryMovement, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء حركة مخزون جديدة
    Create new inventory movement
    """
    try:
        # جلب المنتج
        product = await db.products.find_one({'id': movement.productId}, {'_id': 0})
        if not product:
            raise HTTPException(status_code=404, detail='المنتج غير موجود')
        
        current_quantity = product.get('quantity', 0)
        
        # حساب الكمية الجديدة
        if movement.movementType in ['addition', 'purchase', 'return']:
            new_quantity = current_quantity + movement.quantity
        elif movement.movementType in ['subtraction', 'sale']:
            new_quantity = current_quantity - movement.quantity
            if new_quantity < 0:
                raise HTTPException(status_code=400, detail='الكمية غير كافية في المخزون')
        elif movement.movementType == 'adjustment':
            new_quantity = movement.quantity
        else:
            raise HTTPException(status_code=400, detail='نوع حركة غير صحيح')
        
        # إنشاء الحركة
        movement_dict = movement.dict()
        movement_dict['id'] = str(uuid4())
        movement_dict['quantityBefore'] = current_quantity
        movement_dict['quantityAfter'] = new_quantity
        movement_dict['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        # حفظ الحركة
        await db.inventory_movements.insert_one(movement_dict)
        
        # تحديث كمية المنتج
        await db.products.update_one(
            {'id': movement.productId},
            {'$set': {'quantity': new_quantity}}
        )
        
        return {
            'success': True,
            'message': 'تم تسجيل الحركة بنجاح',
            'movement': movement_dict
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating movement: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في تسجيل الحركة: {str(e)}")


@router.get('/movements', response_model=List[dict])
async def get_movements(
    product_id: Optional[str] = None,
    movement_type: Optional[str] = None,
    limit: int = 100,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    جلب حركات المخزون
    Get inventory movements
    """
    try:
        query = {}
        if product_id:
            query['productId'] = product_id
        if movement_type:
            query['movementType'] = movement_type
        
        movements = await db.inventory_movements.find(
            query, {'_id': 0}
        ).sort('createdAt', -1).limit(limit).to_list(limit)
        
        return movements
        
    except Exception as e:
        logger.error(f"Error fetching movements: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Stock Adjustments ============

@router.post('/adjustments', response_model=dict)
async def create_adjustment(adjustment: StockAdjustment, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء تسوية مخزون
    Create stock adjustment
    """
    try:
        # إنشاء حركة تسوية
        movement = InventoryMovement(
            productId=adjustment.productId,
            productName='',  # سيتم تحديثه
            movementType='adjustment',
            quantity=adjustment.actualQuantity,
            quantityBefore=adjustment.systemQuantity,
            quantityAfter=adjustment.actualQuantity,
            date=datetime.now(timezone.utc).isoformat(),
            reason=adjustment.reason,
            notes=adjustment.notes,
            createdBy=adjustment.adjustedBy
        )
        
        # حفظ الحركة وتحديث المخزون
        result = await create_movement(movement, db)
        
        return result
        
    except Exception as e:
        logger.error(f"Error creating adjustment: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Inventory Counts (الجرد) ============

@router.post('/counts', response_model=dict)
async def create_inventory_count(count: InventoryCount, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء جرد جديد
    Create new inventory count
    """
    try:
        count_dict = count.dict()
        count_dict['id'] = str(uuid4())
        count_dict['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        await db.inventory_counts.insert_one(count_dict)
        
        return {
            'success': True,
            'message': 'تم إنشاء الجرد بنجاح',
            'count': count_dict
        }
        
    except Exception as e:
        logger.error(f"Error creating inventory count: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/counts', response_model=List[dict])
async def get_inventory_counts(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب جميع الجرود
    Get all inventory counts
    """
    try:
        counts = await db.inventory_counts.find(
            {}, {'_id': 0}
        ).sort('createdAt', -1).to_list(100)
        
        return counts
        
    except Exception as e:
        logger.error(f"Error fetching counts: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/counts/{count_id}', response_model=dict)
async def get_inventory_count(count_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب جرد محدد
    Get specific inventory count
    """
    try:
        count = await db.inventory_counts.find_one({'id': count_id}, {'_id': 0})
        if not count:
            raise HTTPException(status_code=404, detail='الجرد غير موجود')
        
        return count
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching count: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put('/counts/{count_id}', response_model=dict)
async def update_inventory_count(
    count_id: str,
    count: InventoryCount,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    تحديث جرد
    Update inventory count
    """
    try:
        update_data = count.dict(exclude_unset=True)
        
        if count.status == 'completed':
            update_data['completedAt'] = datetime.now(timezone.utc).isoformat()
        
        await db.inventory_counts.update_one(
            {'id': count_id},
            {'$set': update_data}
        )
        
        updated_count = await db.inventory_counts.find_one({'id': count_id}, {'_id': 0})
        
        return {
            'success': True,
            'message': 'تم تحديث الجرد بنجاح',
            'count': updated_count
        }
        
    except Exception as e:
        logger.error(f"Error updating count: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/counts/{count_id}/complete', response_model=dict)
async def complete_inventory_count(count_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إكمال الجرد وتطبيق التسويات
    Complete count and apply adjustments
    """
    try:
        count = await db.inventory_counts.find_one({'id': count_id}, {'_id': 0})
        if not count:
            raise HTTPException(status_code=404, detail='الجرد غير موجود')
        
        # تطبيق التسويات لكل منتج به فرق
        adjustments_made = 0
        for item in count.get('items', []):
            if item.get('difference', 0) != 0:
                # إنشاء حركة تسوية
                movement = InventoryMovement(
                    productId=item['productId'],
                    productName=item['productName'],
                    movementType='adjustment',
                    quantity=item['countedQuantity'],
                    quantityBefore=item['systemQuantity'],
                    quantityAfter=item['countedQuantity'],
                    date=datetime.now(timezone.utc).isoformat(),
                    reason=f"جرد مخزون - {count_id}",
                    referenceType='inventory_count',
                    referenceId=count_id,
                    notes=item.get('notes', ''),
                    createdBy=count['countedBy']
                )
                
                await create_movement(movement, db)
                adjustments_made += 1
        
        # تحديث حالة الجرد
        await db.inventory_counts.update_one(
            {'id': count_id},
            {'$set': {
                'status': 'completed',
                'completedAt': datetime.now(timezone.utc).isoformat()
            }}
        )
        
        return {
            'success': True,
            'message': f'تم إكمال الجرد وتطبيق {adjustments_made} تسوية',
            'adjustmentsMade': adjustments_made
        }
        
    except Exception as e:
        logger.error(f"Error completing count: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Alerts ============

@router.get('/alerts', response_model=List[dict])
async def get_alerts(status: Optional[str] = None, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب تنبيهات المخزون
    Get inventory alerts
    """
    try:
        # جلب المنتجات وإنشاء تنبيهات
        products = await db.products.find({}, {'_id': 0}).to_list(10000)
        
        alerts = []
        for product in products:
            quantity = product.get('quantity', 0)
            minimum_quantity = product.get('minimumQuantity', 10)
            
            if quantity == 0:
                alerts.append({
                    'id': str(uuid4()),
                    'productId': product['id'],
                    'productName': product['name'],
                    'alertType': 'out_of_stock',
                    'currentQuantity': quantity,
                    'minimumQuantity': minimum_quantity,
                    'message': f"المنتج {product['name']} نفذ من المخزون",
                    'status': 'active',
                    'createdAt': datetime.now(timezone.utc).isoformat()
                })
            elif quantity <= minimum_quantity:
                alerts.append({
                    'id': str(uuid4()),
                    'productId': product['id'],
                    'productName': product['name'],
                    'alertType': 'low_stock',
                    'currentQuantity': quantity,
                    'minimumQuantity': minimum_quantity,
                    'message': f"المنتج {product['name']} قارب على النفاذ (الكمية: {quantity})",
                    'status': 'active',
                    'createdAt': datetime.now(timezone.utc).isoformat()
                })
        
        # تصفية حسب الحالة
        if status:
            alerts = [a for a in alerts if a['status'] == status]
        
        return alerts
        
    except Exception as e:
        logger.error(f"Error fetching alerts: {e}")
        raise HTTPException(status_code=500, detail=str(e))
