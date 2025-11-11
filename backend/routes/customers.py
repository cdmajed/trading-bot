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
