from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel
from typing import List, Optional
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/roles', tags=['roles'])

from typing import Union

class Permission(BaseModel):
    module: str  # dashboard, customers, suppliers, products, invoices, employees, assets, accounting, reports, settings
    canView: bool = False
    canAdd: bool = False
    canEdit: bool = False
    canDelete: bool = False

class Role(BaseModel):
    id: str = None
    name: str
    nameEn: str
    description: str
    permissions: Union[List[Permission], List[str]]  # يدعم النظامين: القديم والجديد
    status: str = 'active'

class RoleCreate(BaseModel):
    name: str
    nameEn: str
    description: str
    permissions: Union[List[Permission], List[str]]  # يدعم النظامين: القديم والجديد

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    nameEn: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[Union[List[Permission], List[str]]] = None  # يدعم النظامين
    status: Optional[str] = None

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_roles(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        roles = await db.roles.find().to_list(1000)
        for role in roles:
            if '_id' in role:
                role['_id'] = str(role['_id'])
        return {'roles': roles}
    except Exception as e:
        logger.error(f"Error fetching roles: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_role(role: RoleCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        role_dict = role.dict()
        role_dict['id'] = str(uuid.uuid4())
        role_dict['status'] = 'active'
        role_dict['createdAt'] = datetime.utcnow().isoformat()
        result = await db.roles.insert_one(role_dict)
        role_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'role': role_dict}
    except Exception as e:
        logger.error(f"Error creating role: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{role_id}', response_model=dict)
async def update_role(role_id: str, role_update: RoleUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in role_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.roles.update_one(
            {'id': role_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Role not found')
        
        updated_role = await db.roles.find_one({'id': role_id})
        if '_id' in updated_role:
            updated_role['_id'] = str(updated_role['_id'])
        
        return {'success': True, 'role': updated_role}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating role: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{role_id}', response_model=dict)
async def delete_role(role_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.roles.delete_one({'id': role_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Role not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting role: {e}")
        raise HTTPException(status_code=500, detail=str(e))
