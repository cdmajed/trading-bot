"""
API endpoints لإدارة النسخ الاحتياطي
Backup Management API Endpoints
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import logging
from typing import List, Optional
from backup_service import create_backup, restore_backup, list_backups

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/backup', tags=['backup'])


class BackupInfo(BaseModel):
    name: str
    created: str
    size_mb: float


class BackupResponse(BaseModel):
    success: bool
    message: str
    backup_name: Optional[str] = None


@router.post('/create', response_model=BackupResponse)
async def create_manual_backup():
    """
    إنشاء نسخة احتياطية يدوية
    Create manual backup
    """
    try:
        success = create_backup()
        
        if success:
            backups = list_backups()
            latest_backup = backups[0]['name'] if backups else None
            
            return BackupResponse(
                success=True,
                message='تم إنشاء النسخة الاحتياطية بنجاح',
                backup_name=latest_backup
            )
        else:
            raise HTTPException(status_code=500, detail='فشل إنشاء النسخة الاحتياطية')
            
    except Exception as e:
        logger.error(f"Error creating backup: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/list', response_model=List[BackupInfo])
async def get_backups_list():
    """
    عرض جميع النسخ الاحتياطية
    List all backups
    """
    try:
        backups = list_backups()
        return [BackupInfo(**backup) for backup in backups]
        
    except Exception as e:
        logger.error(f"Error listing backups: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/restore/{backup_name}', response_model=BackupResponse)
async def restore_from_backup(backup_name: str):
    """
    استرجاع نسخة احتياطية
    Restore from backup
    
    ⚠️ تحذير: سيتم استبدال جميع البيانات الحالية!
    Warning: This will replace all current data!
    """
    try:
        success = restore_backup(backup_name)
        
        if success:
            return BackupResponse(
                success=True,
                message=f'تم استرجاع النسخة الاحتياطية بنجاح: {backup_name}',
                backup_name=backup_name
            )
        else:
            raise HTTPException(status_code=500, detail='فشل استرجاع النسخة الاحتياطية')
            
    except Exception as e:
        logger.error(f"Error restoring backup: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/status')
async def get_backup_status():
    """
    الحصول على حالة النسخ الاحتياطي
    Get backup status
    """
    try:
        backups = list_backups()
        
        total_size = sum(b['size_mb'] for b in backups)
        latest_backup = backups[0] if backups else None
        
        return {
            'success': True,
            'total_backups': len(backups),
            'total_size_mb': round(total_size, 2),
            'latest_backup': latest_backup,
            'automatic_backup_enabled': True,
            'backup_frequency': 'كل 6 ساعات + يومياً الساعة 2 صباحاً'
        }
        
    except Exception as e:
        logger.error(f"Error getting backup status: {e}")
        raise HTTPException(status_code=500, detail=str(e))
