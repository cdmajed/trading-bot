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
