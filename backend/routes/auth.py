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
    # For demo purposes, accept admin@smacc.com with any password
    if user_login.email == 'admin@smacc.com':
        user = {
            'id': '1',
            'name': 'أحمد محمد',
            'email': user_login.email,
            'role': 'admin',
            'company': 'شركة النجاح التجارية'
        }
        return {
            'success': True,
            'user': user,
            'token': 'demo-token-123'
        }
    
    # Check database for other users
    user = await db.users.find_one({'email': user_login.email})
    if not user:
        raise HTTPException(status_code=401, detail='Invalid credentials')
    
    # Verify password (simplified for demo)
    if user_login.password != user.get('password'):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    
    return {
        'success': True,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'role': user['role'],
            'company': user['company']
        },
        'token': 'demo-token-123'
    }

@router.post('/logout')
async def logout():
    return {'success': True}
