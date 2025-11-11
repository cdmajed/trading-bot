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
        import uuid
        import base64
        import json
        
        # Generate invoice number
        count = await db.invoices.count_documents({})
        invoice_number = f"INV-{str(count + 1).zfill(3)}"
        
        # Calculate total and tax
        total = sum(item.quantity * item.price for item in invoice_data.items)
        tax = total * 0.15  # 15% VAT
        
        # Generate barcode (using invoice number)
        barcode = invoice_number
        
        # Generate QR code data (Base64 encoded)
        # ZATCA format: Seller name|VAT number|timestamp|total|tax
        qr_data = {
            "seller": "منشأة تجريبية",
            "vat": "300000000000003",
            "timestamp": invoice_data.date,
            "total": f"{total:.2f}",
            "tax": f"{tax:.2f}"
        }
        qr_code = base64.b64encode(json.dumps(qr_data).encode()).decode()
        
        invoice_obj = Invoice(
            invoiceNumber=invoice_number,
            total=total,
            tax=tax,
            barcode=barcode,
            qrCode=qr_code,
            **invoice_data.dict()
        )
        result = await db.invoices.insert_one(invoice_obj.dict())
        invoice_dict = invoice_obj.dict()
        invoice_dict['_id'] = str(result.inserted_id)
        
        # Create automatic journal entry
        try:
            from datetime import datetime
            import uuid
            
            je_count = await db.journal_entries.count_documents({})
            entry_number = f"JE-{str(je_count + 1).zfill(5)}"
            
            if invoice_data.type == 'sale':
                # Sale: Debit Cash/Bank, Credit Revenue
                lines = [
                    {'accountId': '4', 'accountName': 'البنك', 'debit': invoice_data.total, 'credit': 0},
                    {'accountId': '7', 'accountName': 'الإيرادات', 'debit': 0, 'credit': invoice_data.total}
                ]
            else:  # purchase
                # Purchase: Debit Expense, Credit Cash/Bank
                lines = [
                    {'accountId': '8', 'accountName': 'المصروفات', 'debit': invoice_data.total, 'credit': 0},
                    {'accountId': '4', 'accountName': 'البنك', 'debit': 0, 'credit': invoice_data.total}
                ]
            
            journal_entry = {
                'id': str(uuid.uuid4()),
                'entryNumber': entry_number,
                'date': invoice_data.date,
                'description': f"قيد تلقائي من الفاتورة {invoice_number}",
                'lines': lines,
                'status': 'posted',
                'invoiceId': invoice_dict['id'],
                'createdAt': datetime.utcnow().isoformat()
            }
            
            await db.journal_entries.insert_one(journal_entry)
            
            # Update account balances
            for line in lines:
                account = await db.accounts.find_one({'id': line['accountId']})
                if account:
                    if account['type'] in ['asset', 'expense']:
                        new_balance = account['balance'] + line['debit'] - line['credit']
                    else:
                        new_balance = account['balance'] + line['credit'] - line['debit']
                    
                    await db.accounts.update_one(
                        {'id': line['accountId']},
                        {'$set': {'balance': new_balance}}
                    )
        except Exception as je_error:
            logger.error(f"Error creating journal entry: {je_error}")
        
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
