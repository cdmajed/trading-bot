from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from models import Invoice, InvoiceCreate, InvoiceStatusUpdate
from typing import List
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/invoices', tags=['invoices'])

async def get_db():
    from server import db
    return db

@router.get('', response_model=dict)
async def get_invoices(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        invoices = await db.invoices.find().to_list(1000)
        for invoice in invoices:
            if '_id' in invoice:
                invoice['_id'] = str(invoice['_id'])
        return {'invoices': invoices}
    except Exception as e:
        logger.error(f"Error fetching invoices: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('', response_model=dict)
async def create_invoice(invoice_data: InvoiceCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Generate invoice number
        count = await db.invoices.count_documents({})
        invoice_number = f"INV-{str(count + 1).zfill(3)}"
        
        invoice_obj = Invoice(
            invoiceNumber=invoice_number,
            **invoice_data.dict()
        )
        result = await db.invoices.insert_one(invoice_obj.dict())
        invoice_dict = invoice_obj.dict()
        invoice_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'invoice': invoice_dict}
    except Exception as e:
        logger.error(f"Error creating invoice: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/{invoice_id}', response_model=dict)
async def get_invoice(invoice_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        invoice = await db.invoices.find_one({'id': invoice_id})
        if not invoice:
            raise HTTPException(status_code=404, detail='Invoice not found')
        if '_id' in invoice:
            invoice['_id'] = str(invoice['_id'])
        return {'invoice': invoice}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching invoice: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/{invoice_id}/status', response_model=dict)
async def update_invoice_status(invoice_id: str, status_update: InvoiceStatusUpdate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        result = await db.invoices.update_one(
            {'id': invoice_id},
            {'$set': {'status': status_update.status}}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail='Invoice not found')
        
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating invoice status: {e}")
        raise HTTPException(status_code=500, detail=str(e))
