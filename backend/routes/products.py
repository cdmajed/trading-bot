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
