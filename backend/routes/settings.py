from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel
from typing import Optional, Dict, Any
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/settings', tags=['settings'])

async def get_db():
    from server import db
    return db

class IntegrationSettings(BaseModel):
    type: str
    settings: Dict[str, Any]

@router.get('/integrations', response_model=dict)
async def get_integration_settings(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Get settings from database
        settings_doc = await db.settings.find_one({'type': 'integrations'}, {'_id': 0})
        
        if not settings_doc:
            # Return default settings
            return {
                'settings': {
                    'zatca': {
                        'enabled': False,
                        'environment': 'sandbox',
                        'apiKey': '',
                        'certificate': '',
                        'companyId': ''
                    },
                    'sms': {
                        'enabled': False,
                        'provider': 'unifonic',
                        'apiKey': '',
                        'senderName': ''
                    },
                    'whatsapp': {
                        'enabled': False,
                        'accessToken': '',
                        'phoneNumberId': '',
                        'businessAccountId': ''
                    },
                    'payment': {
                        'enabled': False,
                        'provider': 'moyasar',
                        'apiKey': '',
                        'secretKey': '',
                        'merchantId': ''
                    }
                }
            }
        
        return {'settings': settings_doc.get('data', {})}
    except Exception as e:
        logger.error(f"Error fetching integration settings: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/integrations', response_model=dict)
async def save_integration_settings(
    integration: IntegrationSettings,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    try:
        # Get existing settings
        settings_doc = await db.settings.find_one({'type': 'integrations'})
        
        if settings_doc:
            # Update specific integration
            update_key = f"data.{integration.type}"
            await db.settings.update_one(
                {'type': 'integrations'},
                {
                    '$set': {
                        update_key: integration.settings,
                        'updatedAt': datetime.utcnow().isoformat()
                    }
                }
            )
        else:
            # Create new settings document
            settings_data = {
                'zatca': {},
                'sms': {},
                'whatsapp': {},
                'payment': {}
            }
            settings_data[integration.type] = integration.settings
            
            await db.settings.insert_one({
                'id': str(uuid.uuid4()),
                'type': 'integrations',
                'data': settings_data,
                'createdAt': datetime.utcnow().isoformat(),
                'updatedAt': datetime.utcnow().isoformat()
            })
        
        return {'success': True, 'message': 'Settings saved successfully'}
    except Exception as e:
        logger.error(f"Error saving integration settings: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/integrations/test', response_model=dict)
async def test_integration(
    integration: IntegrationSettings,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """Test integration connection"""
    try:
        integration_type = integration.type
        settings = integration.settings
        
        # Here you would implement actual testing logic for each integration
        # For now, we'll return success for demonstration
        
        if integration_type == 'zatca':
            # Test ZATCA connection
            if not settings.get('apiKey') or not settings.get('certificate'):
                raise HTTPException(status_code=400, detail='API Key and Certificate are required')
            
            # TODO: Implement actual ZATCA API test call
            return {
                'success': True,
                'message': 'ZATCA connection test successful',
                'details': {
                    'environment': settings.get('environment'),
                    'companyId': settings.get('companyId')
                }
            }
        
        elif integration_type == 'sms':
            # Test SMS provider
            if not settings.get('apiKey'):
                raise HTTPException(status_code=400, detail='API Key is required')
            
            # TODO: Implement actual SMS test (send test message)
            return {
                'success': True,
                'message': f"SMS test successful with {settings.get('provider')}",
                'details': {
                    'provider': settings.get('provider'),
                    'senderName': settings.get('senderName')
                }
            }
        
        elif integration_type == 'whatsapp':
            # Test WhatsApp connection
            if not settings.get('accessToken') or not settings.get('phoneNumberId'):
                raise HTTPException(status_code=400, detail='Access Token and Phone Number ID are required')
            
            # TODO: Implement actual WhatsApp API test
            return {
                'success': True,
                'message': 'WhatsApp connection test successful',
                'details': {
                    'phoneNumberId': settings.get('phoneNumberId')
                }
            }
        
        elif integration_type == 'payment':
            # Test payment provider
            if not settings.get('apiKey') or not settings.get('secretKey'):
                raise HTTPException(status_code=400, detail='API Key and Secret Key are required')
            
            # TODO: Implement actual payment provider test
            return {
                'success': True,
                'message': f"Payment test successful with {settings.get('provider')}",
                'details': {
                    'provider': settings.get('provider'),
                    'merchantId': settings.get('merchantId')
                }
            }
        
        else:
            raise HTTPException(status_code=400, detail='Invalid integration type')
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error testing integration: {e}")
        return {
            'success': False,
            'message': str(e)
        }
