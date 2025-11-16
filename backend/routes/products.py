from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from models import Product, ProductCreate, ProductUpdate
from typing import List
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/products', tags=['products'])

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_products(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        products = await db.products.find().to_list(1000)
        for product in products:
            if '_id' in product:
                product['_id'] = str(product['_id'])
        return {'products': products}
    except Exception as e:
        logger.error(f"Error fetching products: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_product(product: ProductCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        product_obj = Product(**product.dict())
        result = await db.products.insert_one(product_obj.dict())
        product_dict = product_obj.dict()
        product_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'product': product_dict}
    except Exception as e:
        logger.error(f"Error creating product: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{product_id}', response_model=dict)
async def update_product(product_id: str, product_update: ProductUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in product_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.products.update_one(
            {'id': product_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Product not found')
        
        updated_product = await db.products.find_one({'id': product_id})
        if '_id' in updated_product:
            updated_product['_id'] = str(updated_product['_id'])
        
        return {'success': True, 'product': updated_product}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating product: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{product_id}', response_model=dict)
async def delete_product(product_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.products.delete_one({'id': product_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Product not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting product: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Import / Export ============

from fastapi import UploadFile, File
from fastapi.responses import StreamingResponse
import csv
import io
from datetime import datetime

@router.post('/import', response_model=dict)
async def import_products(file: UploadFile = File(...), db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    استيراد المنتجات من ملف CSV
    Import products from CSV file
    
    Expected CSV format:
    name,name_en,category,price,quantity,unit,description,barcode,sku
    """
    try:
        # قراءة محتوى الملف
        contents = await file.read()
        decoded = contents.decode('utf-8-sig')  # utf-8-sig لدعم BOM في ملفات Excel العربية
        
        # قراءة CSV
        csv_reader = csv.DictReader(io.StringIO(decoded))
        
        imported_count = 0
        errors = []
        
        for row_num, row in enumerate(csv_reader, start=2):
            try:
                # تنظيف البيانات
                product_data = {
                    'id': str(row_num),
                    'name': row.get('name', '').strip(),
                    'name_en': row.get('name_en', '').strip() or row.get('name', '').strip(),
                    'category': row.get('category', 'عام').strip(),
                    'price': float(row.get('price', 0)),
                    'quantity': int(row.get('quantity', 0)),
                    'unit': row.get('unit', 'قطعة').strip(),
                    'description': row.get('description', '').strip(),
                    'barcode': row.get('barcode', '').strip(),
                    'sku': row.get('sku', '').strip(),
                    'status': row.get('status', 'active').strip(),
                    'createdAt': datetime.utcnow().isoformat()
                }
                
                # التحقق من الحقول المطلوبة
                if not product_data['name']:
                    errors.append(f"صف {row_num}: اسم المنتج مطلوب")
                    continue
                
                # التحقق من وجود المنتج (حسب الاسم أو الباركود)
                existing = None
                if product_data['barcode']:
                    existing = await db.products.find_one({'barcode': product_data['barcode']})
                
                if not existing and product_data['name']:
                    existing = await db.products.find_one({'name': product_data['name']})
                
                if existing:
                    # تحديث المنتج الموجود
                    await db.products.update_one(
                        {'_id': existing['_id']},
                        {'$set': product_data}
                    )
                else:
                    # إضافة منتج جديد
                    await db.products.insert_one(product_data)
                
                imported_count += 1
                
            except Exception as e:
                errors.append(f"صف {row_num}: {str(e)}")
        
        return {
            'success': True,
            'imported': imported_count,
            'errors': errors,
            'message': f'تم استيراد {imported_count} منتج بنجاح'
        }
        
    except Exception as e:
        logger.error(f"Error importing products: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في الاستيراد: {str(e)}")


@router.get('/export')
async def export_products(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    تصدير جميع المنتجات إلى ملف CSV
    Export all products to CSV file
    """
    try:
        # جلب جميع المنتجات
        products = await db.products.find({}, {'_id': 0}).to_list(10000)
        
        # إنشاء CSV في الذاكرة
        output = io.StringIO()
        
        # تحديد الأعمدة
        fieldnames = [
            'id', 'name', 'name_en', 'category', 'price', 
            'quantity', 'unit', 'description', 'barcode', 
            'sku', 'status', 'createdAt'
        ]
        
        writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction='ignore')
        
        # كتابة الترويسة
        writer.writeheader()
        
        # كتابة البيانات
        for product in products:
            writer.writerow(product)
        
        # إعادة المؤشر إلى البداية
        output.seek(0)
        
        # إنشاء اسم الملف مع التاريخ
        filename = f"products_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
        
        # إرجاع الملف
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8-sig')),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Type": "text/csv; charset=utf-8"
            }
        )
        
    except Exception as e:
        logger.error(f"Error exporting products: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في التصدير: {str(e)}")


@router.get('/export/template')
async def export_template():
    """
    تنزيل قالب CSV للاستيراد
    Download CSV template for import
    """
    try:
        # إنشاء قالب CSV
        output = io.StringIO()
        
        fieldnames = [
            'name', 'name_en', 'category', 'price', 
            'quantity', 'unit', 'description', 'barcode', 
            'sku', 'status'
        ]
        
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        
        # إضافة صف مثال
        writer.writerow({
            'name': 'منتج تجريبي',
            'name_en': 'Sample Product',
            'category': 'إلكترونيات',
            'price': '100.00',
            'quantity': '50',
            'unit': 'قطعة',
            'description': 'وصف المنتج',
            'barcode': '1234567890',
            'sku': 'SKU-001',
            'status': 'active'
        })
        
        output.seek(0)
        
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode('utf-8-sig')),
            media_type="text/csv",
            headers={
                "Content-Disposition": "attachment; filename=products_template.csv",
                "Content-Type": "text/csv; charset=utf-8"
            }
        )
        
    except Exception as e:
        logger.error(f"Error creating template: {e}")
        raise HTTPException(status_code=500, detail=str(e))

