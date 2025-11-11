from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel
from typing import Optional
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/assets', tags=['assets'])

class Asset(BaseModel):
    id: str = None
    name: str
    category: str
    purchaseDate: str
    purchasePrice: float
    currentValue: float
    depreciation: float
    location: str
    status: str = 'active'

class AssetCreate(BaseModel):
    name: str
    category: str
    purchaseDate: str
    purchasePrice: float
    currentValue: float
    depreciation: float = 0
    location: str
    status: str = 'active'

class AssetUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    purchaseDate: Optional[str] = None
    purchasePrice: Optional[float] = None
    currentValue: Optional[float] = None
    depreciation: Optional[float] = None
    location: Optional[str] = None
    status: Optional[str] = None

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_assets(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        assets = await db.assets.find().to_list(1000)
        for asset in assets:
            if '_id' in asset:
                asset['_id'] = str(asset['_id'])
        return {'assets': assets}
    except Exception as e:
        logger.error(f"Error fetching assets: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_asset(asset: AssetCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        asset_dict = asset.dict()
        asset_dict['id'] = str(uuid.uuid4())
        asset_dict['createdAt'] = datetime.utcnow().isoformat()
        result = await db.assets.insert_one(asset_dict)
        asset_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'asset': asset_dict}
    except Exception as e:
        logger.error(f"Error creating asset: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{asset_id}', response_model=dict)
async def update_asset(asset_id: str, asset_update: AssetUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        update_data = {k: v for k, v in asset_update.dict().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail='No data to update')
        
        result = await db.assets.update_one(
            {'id': asset_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Asset not found')
        
        updated_asset = await db.assets.find_one({'id': asset_id})
        if '_id' in updated_asset:
            updated_asset['_id'] = str(updated_asset['_id'])
        
        return {'success': True, 'asset': updated_asset}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating asset: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete('/{asset_id}', response_model=dict)
async def delete_asset(asset_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.assets.delete_one({'id': asset_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='Asset not found')
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting asset: {e}")
        raise HTTPException(status_code=500, detail=str(e))
