"""
مسارات إدارة الرخص والسجلات
Licenses and Documents Routes
"""

from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime, timezone, timedelta
from typing import Optional, List
import logging
from uuid import uuid4

from models_licenses import License, LicenseCreate, LicenseUpdate, LicenseRenewal

router = APIRouter(prefix="/api/licenses", tags=["Licenses"])
logger = logging.getLogger(__name__)


async def get_db():
    from server import db
    return db


# ============ CRUD Operations ============

@router.post('/', response_model=dict)
async def create_license(license_data: LicenseCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء رخصة أو سجل جديد
    Create new license or document
    """
    try:
        license_dict = license_data.dict()
        license_dict['id'] = str(uuid4())
        license_dict['createdAt'] = datetime.now(timezone.utc).isoformat()
        license_dict['updatedAt'] = datetime.now(timezone.utc).isoformat()
        
        # تحديد الحالة بناءً على تاريخ الانتهاء
        expiry_date = datetime.fromisoformat(license_dict['expiryDate'].replace('Z', '+00:00'))
        today = datetime.now(timezone.utc)
        
        if expiry_date < today:
            license_dict['status'] = 'expired'
        else:
            license_dict['status'] = 'active'
        
        await db.licenses.insert_one(license_dict)
        
        return {
            'success': True,
            'message': 'تم إنشاء الرخصة بنجاح',
            'license': license_dict
        }
        
    except Exception as e:
        logger.error(f"Error creating license: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء الرخصة: {str(e)}")


@router.get('/', response_model=List[dict])
async def get_licenses(
    status: Optional[str] = None,
    type: Optional[str] = None,
    company: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    جلب جميع الرخص
    Get all licenses
    """
    try:
        query = {}
        if status:
            query['status'] = status
        if type:
            query['type'] = type
        if company:
            query['company'] = company
        
        licenses = await db.licenses.find(query, {'_id': 0}).sort('expiryDate', 1).to_list(1000)
        
        # تحديث الحالة لكل رخصة
        today = datetime.now(timezone.utc)
        for license in licenses:
            expiry_date = datetime.fromisoformat(license['expiryDate'].replace('Z', '+00:00'))
            
            if expiry_date < today:
                license['status'] = 'expired'
                license['daysUntilExpiry'] = 0
                license['isExpired'] = True
            else:
                days_diff = (expiry_date - today).days
                license['daysUntilExpiry'] = days_diff
                license['isExpired'] = False
                
                if days_diff <= license.get('alertDays', 60):
                    license['needsAlert'] = True
                else:
                    license['needsAlert'] = False
        
        return licenses
        
    except Exception as e:
        logger.error(f"Error fetching licenses: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/overview', response_model=dict)
async def get_licenses_overview(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    نظرة عامة على الرخص
    Licenses Overview
    """
    try:
        licenses = await db.licenses.find({}, {'_id': 0}).to_list(1000)
        
        today = datetime.now(timezone.utc)
        
        total = len(licenses)
        active = 0
        expired = 0
        expiring_soon = 0
        expiring_soon_list = []
        expired_list = []
        
        for license in licenses:
            expiry_date = datetime.fromisoformat(license['expiryDate'].replace('Z', '+00:00'))
            days_diff = (expiry_date - today).days
            
            if expiry_date < today:
                expired += 1
                expired_list.append(license)
            elif days_diff <= license.get('alertDays', 60):
                expiring_soon += 1
                license['daysUntilExpiry'] = days_diff
                expiring_soon_list.append(license)
                active += 1
            else:
                active += 1
        
        return {
            'summary': {
                'total': total,
                'active': active,
                'expired': expired,
                'expiringSoon': expiring_soon
            },
            'expiringSoonList': sorted(expiring_soon_list, key=lambda x: x['daysUntilExpiry'])[:10],
            'expiredList': expired_list[:10]
        }
        
    except Exception as e:
        logger.error(f"Error fetching overview: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/alerts', response_model=List[dict])
async def get_license_alerts(db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب تنبيهات الرخص
    Get license alerts
    """
    try:
        licenses = await db.licenses.find({}, {'_id': 0}).to_list(1000)
        
        today = datetime.now(timezone.utc)
        alerts = []
        
        for license in licenses:
            expiry_date = datetime.fromisoformat(license['expiryDate'].replace('Z', '+00:00'))
            days_diff = (expiry_date - today).days
            
            if expiry_date < today:
                # منتهية
                alerts.append({
                    'id': str(uuid4()),
                    'licenseId': license['id'],
                    'licenseName': license['name'],
                    'type': 'expired',
                    'severity': 'critical',
                    'message': f"الرخصة '{license['name']}' منتهية منذ {abs(days_diff)} يوم",
                    'daysUntilExpiry': days_diff,
                    'expiryDate': license['expiryDate'],
                    'license': license
                })
            elif days_diff <= license.get('alertDays', 60):
                # قريبة من الانتهاء
                severity = 'high' if days_diff <= 30 else 'medium'
                alerts.append({
                    'id': str(uuid4()),
                    'licenseId': license['id'],
                    'licenseName': license['name'],
                    'type': 'expiring_soon',
                    'severity': severity,
                    'message': f"الرخصة '{license['name']}' ستنتهي خلال {days_diff} يوم",
                    'daysUntilExpiry': days_diff,
                    'expiryDate': license['expiryDate'],
                    'license': license
                })
        
        # ترتيب حسب الأولوية (المنتهية أولاً ثم الأقرب للانتهاء)
        alerts.sort(key=lambda x: (x['type'] != 'expired', x['daysUntilExpiry']))
        
        return alerts
        
    except Exception as e:
        logger.error(f"Error fetching alerts: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/{license_id}', response_model=dict)
async def get_license(license_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب رخصة محددة
    Get specific license
    """
    try:
        license = await db.licenses.find_one({'id': license_id}, {'_id': 0})
        if not license:
            raise HTTPException(status_code=404, detail='الرخصة غير موجودة')
        
        # حساب الأيام المتبقية
        expiry_date = datetime.fromisoformat(license['expiryDate'].replace('Z', '+00:00'))
        today = datetime.now(timezone.utc)
        days_diff = (expiry_date - today).days
        
        license['daysUntilExpiry'] = days_diff
        license['isExpired'] = days_diff < 0
        
        # جلب سجل التجديدات
        renewals = await db.license_renewals.find(
            {'licenseId': license_id},
            {'_id': 0}
        ).sort('renewalDate', -1).to_list(100)
        
        license['renewals'] = renewals
        
        return license
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching license: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put('/{license_id}', response_model=dict)
async def update_license(
    license_id: str,
    license_update: LicenseUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    تحديث رخصة
    Update license
    """
    try:
        # التحقق من وجود الرخصة
        existing = await db.licenses.find_one({'id': license_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='الرخصة غير موجودة')
        
        update_data = license_update.dict(exclude_unset=True)
        update_data['updatedAt'] = datetime.now(timezone.utc).isoformat()
        
        await db.licenses.update_one(
            {'id': license_id},
            {'$set': update_data}
        )
        
        updated_license = await db.licenses.find_one({'id': license_id}, {'_id': 0})
        
        return {
            'success': True,
            'message': 'تم تحديث الرخصة بنجاح',
            'license': updated_license
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating license: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete('/{license_id}', response_model=dict)
async def delete_license(license_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    حذف رخصة
    Delete license
    """
    try:
        result = await db.licenses.delete_one({'id': license_id})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail='الرخصة غير موجودة')
        
        # حذف سجلات التجديد المرتبطة
        await db.license_renewals.delete_many({'licenseId': license_id})
        
        return {
            'success': True,
            'message': 'تم حذف الرخصة بنجاح'
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting license: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Renewal Operations ============

@router.post('/{license_id}/renew', response_model=dict)
async def renew_license(
    license_id: str,
    renewal: LicenseRenewal,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    تجديد رخصة
    Renew license
    """
    try:
        # التحقق من وجود الرخصة
        license = await db.licenses.find_one({'id': license_id}, {'_id': 0})
        if not license:
            raise HTTPException(status_code=404, detail='الرخصة غير موجودة')
        
        # تسجيل التجديد
        renewal_dict = renewal.dict()
        renewal_dict['id'] = str(uuid4())
        renewal_dict['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        await db.license_renewals.insert_one(renewal_dict)
        
        # تحديث تاريخ الانتهاء في الرخصة
        await db.licenses.update_one(
            {'id': license_id},
            {'$set': {
                'expiryDate': renewal.newExpiryDate,
                'status': 'active',
                'updatedAt': datetime.now(timezone.utc).isoformat()
            }}
        )
        
        return {
            'success': True,
            'message': 'تم تجديد الرخصة بنجاح',
            'renewal': renewal_dict
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error renewing license: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في تجديد الرخصة: {str(e)}")


@router.get('/{license_id}/renewals', response_model=List[dict])
async def get_license_renewals(license_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب سجل تجديدات رخصة
    Get license renewal history
    """
    try:
        renewals = await db.license_renewals.find(
            {'licenseId': license_id},
            {'_id': 0}
        ).sort('renewalDate', -1).to_list(100)
        
        return renewals
        
    except Exception as e:
        logger.error(f"Error fetching renewals: {e}")
        raise HTTPException(status_code=500, detail=str(e))
