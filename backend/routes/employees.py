from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, EmailStr
from typing import Optional
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/employees', tags=['employees'])

class Employee(BaseModel):
    id: str = None
    name: str
    username: Optional[str] = None
    email: EmailStr
    phone: str
    position: str
    department: str
    salary: float
    hireDate: str
    roleId: Optional[str] = None
    companyId: Optional[str] = None
    status: str = 'active'

class EmployeeCreate(BaseModel):
    name: str
    username: Optional[str] = None
    email: EmailStr
    phone: str
    position: str
    department: str
    salary: float
    hireDate: str
    roleId: Optional[str] = None
    companyId: Optional[str] = None
    status: str = 'active'

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    salary: Optional[float] = None
    hireDate: Optional[str] = None
    roleId: Optional[str] = None
    companyId: Optional[str] = None
    status: Optional[str] = None

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_employees(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        employees = await db.employees.find({}, {'_id': 0}).to_list(1000)
        
        # Enrich employees with role and company names
        for employee in employees:
            if employee.get('roleId'):
                role = await db.roles.find_one({'id': employee['roleId']}, {'_id': 0})
                if role:
                    employee['roleName'] = role.get('name', '-')
            
            if employee.get('companyId'):
                company = await db.companies.find_one({'id': employee['companyId']}, {'_id': 0})
                if company:
                    employee['companyName'] = company.get('name', '-')
        
        return {'employees': employees}
    except Exception as e:
        logger.error(f"Error fetching employees: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_employee(employee: EmployeeCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Check if username already exists
        if employee.username:
            existing = await db.employees.find_one({'username': employee.username}, {'_id': 0})
            if existing:
                raise HTTPException(status_code=400, detail='اسم المستخدم موجود بالفعل')
        
        employee_dict = employee.dict()
        employee_dict['id'] = str(uuid.uuid4())
        employee_dict['createdAt'] = datetime.utcnow().isoformat()
        
        await db.employees.insert_one(employee_dict)
        
        # Return employee without _id
        result_employee = await db.employees.find_one({'id': employee_dict['id']}, {'_id': 0})
        return {'success': True, 'employee': result_employee}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating employee: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{employee_id}', response_model=dict)
async def update_employee(employee_id: str, employee_update: EmployeeUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in employee_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.employees.update_one(
            {'id': employee_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Employee not found')
        
        updated_employee = await db.employees.find_one({'id': employee_id})
        if '_id' in updated_employee:
            updated_employee['_id'] = str(updated_employee['_id'])
        
        return {'success': True, 'employee': updated_employee}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating employee: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{employee_id}', response_model=dict)
async def delete_employee(employee_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.employees.delete_one({'id': employee_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Employee not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting employee: {e}")
        raise HTTPException(status_code=500, detail=str(e))
