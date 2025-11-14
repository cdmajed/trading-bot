from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from models import User, UserLogin
from passlib.hash import bcrypt
import os

router = APIRouter(prefix='/api/auth', tags=['auth'])

# Dependency to get database
async def get_db():
    from server import db
    return db

@router.post('/login')
async def login(user_login: UserLogin, db: AsyncIOMotorDatabase = Depends(get_db)):
    # Check database for user by username
    user = await db.users.find_one({'username': user_login.username}, {'_id': 0})
    
    if not user:
        raise HTTPException(status_code=401, detail='اسم المستخدم أو كلمة المرور غير صحيحة')
    
    # Verify password
    if user_login.password != user.get('password'):
        raise HTTPException(status_code=401, detail='اسم المستخدم أو كلمة المرور غير صحيحة')
    
    return {
        'success': True,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'username': user['username'],
            'email': user['email'],
            'role': user['role'],
            'company': user['company'],
            'permissions': user.get('permissions', [])
        },
        'token': 'demo-token-123'
    }

@router.post('/logout')
async def logout():
    return {'success': True}
