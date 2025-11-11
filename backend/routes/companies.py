from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, EmailStr
from typing import Optional
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/companies', tags=['companies'])

class Company(BaseModel):
    id: str = None
    name: str
    nameEn: str
    commercialRegister: str
    taxNumber: Optional[str] = None
    email: EmailStr
    phone: str
    address: str
    city: str
    country: str
    status: str = 'active'

class CompanyCreate(BaseModel):
    name: str
    nameEn: str
    commercialRegister: str
    taxNumber: Optional[str] = None
    email: EmailStr
    phone: str
    address: str
    city: str
    country: str

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    nameEn: Optional[str] = None
    commercialRegister: Optional[str] = None
    taxNumber: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    status: Optional[str] = None

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_companies(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        companies = await db.companies.find().to_list(1000)
        for company in companies:
            if '_id' in company:
                company['_id'] = str(company['_id'])
        return {'companies': companies}
    except Exception as e:
        logger.error(f"Error fetching companies: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_company(company: CompanyCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        company_dict = company.dict()
        company_dict['id'] = str(uuid.uuid4())
        company_dict['status'] = 'active'
        company_dict['createdAt'] = datetime.utcnow().isoformat()
        result = await db.companies.insert_one(company_dict)
        company_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'company': company_dict}
    except Exception as e:
        logger.error(f"Error creating company: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{company_id}', response_model=dict)
async def update_company(company_id: str, company_update: CompanyUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in company_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.companies.update_one(
            {'id': company_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Company not found')
        
        updated_company = await db.companies.find_one({'id': company_id})
        if '_id' in updated_company:
            updated_company['_id'] = str(updated_company['_id'])
        
        return {'success': True, 'company': updated_company}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating company: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{company_id}', response_model=dict)
async def delete_company(company_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.companies.delete_one({'id': company_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Company not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting company: {e}")
        raise HTTPException(status_code=500, detail=str(e))
