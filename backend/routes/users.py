from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import logging
import uuid
from datetime import datetime
from permissions import (
    ALL_PERMISSIONS, 
    get_default_permissions,
    DEFAULT_ROLE_PERMISSIONS,
    has_permission
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/users', tags=['users'])

# Dependency to get database
async def get_db():
    from server import db
    return db


class UserCreate(BaseModel):
    name: str
    username: str
    email: EmailStr
    password: str
    role: str
    company: str
    permissions: List[str] = []
    # حقول الموظف الإضافية
    phone: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    salary: Optional[float] = 0
    hireDate: Optional[str] = None
    status: Optional[str] = 'active'


class UserUpdate(BaseModel):
    name: Optional[str] = None
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[str] = None
    permissions: Optional[List[str]] = None
    # حقول الموظف الإضافية
    phone: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    salary: Optional[float] = None
    hireDate: Optional[str] = None
    status: Optional[str] = None


@router.get('/permissions', response_model=dict)
async def get_permissions():
    """
    الحصول على قائمة جميع الصلاحيات المتاحة
    Get all available permissions
    """
    try:
        # تنظيم الصلاحيات حسب الفئة
        permissions_by_category = {
            "sales": [],
            "shifts": [],
            "management": [],
            "customers": [],
            "reports": [],
            "banking": [],
            "financial": [],
            "licenses": []
        }
        
        for permission_key, permission_data in ALL_PERMISSIONS.items():
            category = permission_data["category"]
            permissions_by_category[category].append({
                "key": permission_key,
                "name_ar": permission_data["name_ar"],
                "name_en": permission_data["name_en"]
            })
        
        return {
            "success": True,
            "permissions": permissions_by_category,
            "defaultRolePermissions": {
                "admin": list(ALL_PERMISSIONS.keys()),
                "accountant": DEFAULT_ROLE_PERMISSIONS.get("accountant", []),
                "fuel_station_employee": DEFAULT_ROLE_PERMISSIONS.get("fuel_station_employee", [])
            }
        }
    except Exception as e:
        logger.error(f"Error getting permissions: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('', response_model=dict)
async def get_users(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    الحصول على قائمة جميع المستخدمين
    Get all users
    """
    try:
        users = await db.users.find({}, {'_id': 0, 'password': 0}).to_list(1000)
        return {'success': True, 'users': users}
    except Exception as e:
        logger.error(f"Error getting users: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post('', response_model=dict)
async def create_user(user: UserCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء مستخدم جديد
    Create new user
    """
    try:
        # التحقق من عدم وجود username مكرر
        existing_user = await db.users.find_one({'username': user.username}, {'_id': 0})
        if existing_user:
            raise HTTPException(status_code=400, detail='اسم المستخدم موجود بالفعل')
        
        # التحقق من عدم وجود email مكرر
        existing_email = await db.users.find_one({'email': user.email}, {'_id': 0})
        if existing_email:
            raise HTTPException(status_code=400, detail='البريد الإلكتروني موجود بالفعل')
        
        # إنشاء المستخدم
        user_data = {
            'id': str(uuid.uuid4()),
            'name': user.name,
            'username': user.username,
            'email': user.email,
            'password': user.password,  # في الإنتاج، يجب تشفير كلمة المرور
            'role': user.role,
            'company': user.company,
            'permissions': user.permissions if user.permissions else get_default_permissions(user.role),
            'createdAt': datetime.utcnow().isoformat(),  # تحويل إلى ISO string
            # حقول الموظف الإضافية
            'phone': user.phone,
            'position': user.position,
            'department': user.department,
            'salary': user.salary,
            'hireDate': user.hireDate,
            'status': user.status
        }
        
        await db.users.insert_one(user_data)
        
        # إزالة _id و password من الرد
        user_data.pop('_id', None)
        user_data.pop('password', None)
        
        return {'success': True, 'message': 'تم إنشاء المستخدم بنجاح', 'user': user_data}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put('/{user_id}', response_model=dict)
async def update_user(user_id: str, user_update: UserUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    تحديث بيانات مستخدم
    Update user
    """
    try:
        existing_user = await db.users.find_one({'id': user_id}, {'_id': 0})
        if not existing_user:
            raise HTTPException(status_code=404, detail='المستخدم غير موجود')
        
        # بناء البيانات المراد تحديثها
        update_data = {}
        if user_update.name:
            update_data['name'] = user_update.name
        if user_update.username:
            # التحقق من عدم وجود username مكرر
            duplicate = await db.users.find_one({'username': user_update.username, 'id': {'$ne': user_id}}, {'_id': 0})
            if duplicate:
                raise HTTPException(status_code=400, detail='اسم المستخدم موجود بالفعل')
            update_data['username'] = user_update.username
        if user_update.email:
            # التحقق من عدم وجود email مكرر
            duplicate = await db.users.find_one({'email': user_update.email, 'id': {'$ne': user_id}}, {'_id': 0})
            if duplicate:
                raise HTTPException(status_code=400, detail='البريد الإلكتروني موجود بالفعل')
            update_data['email'] = user_update.email
        if user_update.password:
            update_data['password'] = user_update.password  # في الإنتاج، يجب تشفير كلمة المرور
        if user_update.role:
            update_data['role'] = user_update.role
        if user_update.permissions is not None:
            update_data['permissions'] = user_update.permissions
        
        if update_data:
            await db.users.update_one(
                {'id': user_id},
                {'$set': update_data}
            )
        
        return {'success': True, 'message': 'تم تحديث المستخدم بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating user: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete('/{user_id}', response_model=dict)
async def delete_user(user_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    حذف مستخدم
    Delete user
    """
    try:
        existing_user = await db.users.find_one({'id': user_id}, {'_id': 0})
        if not existing_user:
            raise HTTPException(status_code=404, detail='المستخدم غير موجود')
        
        await db.users.delete_one({'id': user_id})
        return {'success': True, 'message': 'تم حذف المستخدم بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting user: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/{user_id}/check-permission/{permission}', response_model=dict)
async def check_user_permission(user_id: str, permission: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    التحقق من امتلاك المستخدم لصلاحية معينة
    Check if user has specific permission
    """
    try:
        user = await db.users.find_one({'id': user_id}, {'_id': 0})
        if not user:
            raise HTTPException(status_code=404, detail='المستخدم غير موجود')
        
        has_perm = has_permission(user['role'], user.get('permissions', []), permission)
        
        return {
            'success': True,
            'hasPermission': has_perm,
            'permission': permission,
            'user': {
                'id': user['id'],
                'name': user['name'],
                'role': user['role']
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error checking permission: {e}")
        raise HTTPException(status_code=500, detail=str(e))
