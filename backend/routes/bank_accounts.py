"""
APIs إدارة الحسابات البنكية وترحيل مبيعات الشبكة
Bank Accounts and Card Sales Transfer Management APIs
"""

from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
import logging
from typing import List
from datetime import datetime, timezone
from models_bank import (
    BankAccount, BankAccountCreate, BankAccountUpdate,
    BankTransfer, BankTransferCreate, BankTransferUpdate,
    BankTransaction
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/bank', tags=['bank'])

async def get_db():
    from server import db
    return db


# ==================== الحسابات البنكية ====================

@router.get('/accounts', response_model=dict)
async def get_bank_accounts(company: str = None, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    الحصول على جميع الحسابات البنكية
    Get all bank accounts
    """
    try:
        query = {}
        if company:
            query['company'] = company
        
        accounts = await db.bank_accounts.find(query, {'_id': 0}).to_list(1000)
        return {'success': True, 'accounts': accounts}
    except Exception as e:
        logger.error(f"Error getting bank accounts: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/accounts', response_model=dict)
async def create_bank_account(account: BankAccountCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء حساب بنكي جديد
    Create new bank account
    """
    try:
        # التحقق من عدم وجود رقم حساب مكرر
        existing = await db.bank_accounts.find_one({
            'accountNumber': account.accountNumber,
            'company': account.company
        }, {'_id': 0})
        
        if existing:
            raise HTTPException(status_code=400, detail='رقم الحساب موجود بالفعل')
        
        # إنشاء الحساب
        account_data = account.dict()
        account_data['id'] = str(datetime.now(timezone.utc).timestamp())
        account_data['currentBalance'] = account.initialBalance
        account_data['status'] = 'active'
        account_data['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        await db.bank_accounts.insert_one(account_data)
        
        # إذا كان هناك رصيد افتتاحي، سجله كمعاملة
        if account.initialBalance > 0:
            transaction = {
                'id': str(datetime.now(timezone.utc).timestamp()) + '_init',
                'bankAccountId': account_data['id'],
                'company': account.company,
                'transactionDate': datetime.now(timezone.utc).isoformat(),
                'transactionType': 'deposit',
                'amount': account.initialBalance,
                'description': 'رصيد افتتاحي - Initial Balance',
                'balanceAfter': account.initialBalance,
                'createdBy': 'system',
                'createdAt': datetime.now(timezone.utc).isoformat()
            }
            await db.bank_transactions.insert_one(transaction)
        
        return {'success': True, 'message': 'تم إنشاء الحساب البنكي بنجاح', 'account': account_data}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating bank account: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put('/accounts/{account_id}', response_model=dict)
async def update_bank_account(
    account_id: str,
    account_update: BankAccountUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    تحديث بيانات حساب بنكي
    Update bank account
    """
    try:
        existing = await db.bank_accounts.find_one({'id': account_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='الحساب غير موجود')
        
        update_data = {k: v for k, v in account_update.dict().items() if v is not None}
        
        if update_data:
            await db.bank_accounts.update_one(
                {'id': account_id},
                {'$set': update_data}
            )
        
        return {'success': True, 'message': 'تم تحديث الحساب بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating bank account: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete('/accounts/{account_id}', response_model=dict)
async def delete_bank_account(account_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    حذف حساب بنكي
    Delete bank account
    """
    try:
        existing = await db.bank_accounts.find_one({'id': account_id}, {'_id': 0})
        if not existing:
            raise HTTPException(status_code=404, detail='الحساب غير موجود')
        
        # التحقق من عدم وجود ترحيلات مرتبطة
        transfers_count = await db.bank_transfers.count_documents({'bankAccountId': account_id})
        if transfers_count > 0:
            raise HTTPException(status_code=400, detail='لا يمكن حذف حساب له معاملات مسجلة')
        
        await db.bank_accounts.delete_one({'id': account_id})
        return {'success': True, 'message': 'تم حذف الحساب بنجاح'}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting bank account: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== ترحيلات مبيعات الشبكة ====================

@router.get('/transfers', response_model=dict)
async def get_bank_transfers(
    company: str = None,
    bankAccountId: str = None,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    الحصول على جميع ترحيلات مبيعات الشبكة
    Get all card sales transfers
    """
    try:
        query = {}
        if company:
            query['company'] = company
        if bankAccountId:
            query['bankAccountId'] = bankAccountId
        
        transfers = await db.bank_transfers.find(query, {'_id': 0}).to_list(1000)
        return {'success': True, 'transfers': transfers}
    except Exception as e:
        logger.error(f"Error getting transfers: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/transfers', response_model=dict)
async def create_bank_transfer(transfer: BankTransferCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    تسجيل ترحيل مبيعات شبكة جديد
    Create new card sales transfer
    """
    try:
        # التحقق من وجود الحساب البنكي
        account = await db.bank_accounts.find_one({'id': transfer.bankAccountId}, {'_id': 0})
        if not account:
            raise HTTPException(status_code=404, detail='الحساب البنكي غير موجود')
        
        # إنشاء الترحيل
        transfer_data = transfer.dict()
        transfer_data['id'] = str(datetime.now(timezone.utc).timestamp())
        transfer_data['status'] = 'pending'
        transfer_data['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        # حساب المبلغ الفعلي (المبلغ - العمولات)
        if transfer_data.get('actualAmount') is None:
            transfer_data['actualAmount'] = transfer_data['amount'] - transfer_data.get('bankFees', 0)
        
        await db.bank_transfers.insert_one(transfer_data)
        
        # تسجيل المعاملة في الحساب البنكي
        new_balance = account['currentBalance'] + transfer_data['actualAmount']
        
        transaction = {
            'id': str(datetime.now(timezone.utc).timestamp()) + '_trans',
            'bankAccountId': transfer.bankAccountId,
            'company': transfer.company,
            'transactionDate': transfer.transferDate,
            'transactionType': 'card_sales',
            'amount': transfer_data['actualAmount'],
            'description': f'ترحيل مبيعات شبكة من {transfer.salesPeriodStart} إلى {transfer.salesPeriodEnd}',
            'referenceNumber': transfer.referenceNumber,
            'relatedTransferId': transfer_data['id'],
            'balanceAfter': new_balance,
            'createdBy': transfer.createdBy,
            'createdAt': datetime.now(timezone.utc).isoformat()
        }
        
        await db.bank_transactions.insert_one(transaction)
        
        # تحديث رصيد الحساب البنكي
        await db.bank_accounts.update_one(
            {'id': transfer.bankAccountId},
            {'$set': {'currentBalance': new_balance}}
        )
        
        # تحديث حالة الترحيل إلى مكتمل
        await db.bank_transfers.update_one(
            {'id': transfer_data['id']},
            {'$set': {'status': 'completed'}}
        )
        
        return {
            'success': True,
            'message': 'تم تسجيل الترحيل بنجاح',
            'transfer': transfer_data,
            'newBalance': new_balance
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating transfer: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/summary', response_model=dict)
async def get_bank_summary(company: str = None, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    ملخص الأرصدة البنكية
    Bank balances summary
    """
    try:
        query = {}
        if company:
            query['company'] = company
        
        accounts = await db.bank_accounts.find(query, {'_id': 0}).to_list(1000)
        
        total_balance = sum(acc.get('currentBalance', 0) for acc in accounts)
        active_accounts = sum(1 for acc in accounts if acc.get('status') == 'active')
        
        # حساب مجموع الترحيلات
        transfers_query = query.copy()
        transfers_query['status'] = 'completed'
        transfers = await db.bank_transfers.find(transfers_query, {'_id': 0}).to_list(1000)
        total_transferred = sum(t.get('actualAmount', 0) for t in transfers)
        total_fees = sum(t.get('bankFees', 0) for t in transfers)
        
        return {
            'success': True,
            'summary': {
                'totalBalance': total_balance,
                'totalAccounts': len(accounts),
                'activeAccounts': active_accounts,
                'totalTransferred': total_transferred,
                'totalBankFees': total_fees,
                'accounts': accounts
            }
        }
    except Exception as e:
        logger.error(f"Error getting bank summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get('/transactions', response_model=dict)
async def get_bank_transactions(
    bankAccountId: str = None,
    company: str = None,
    limit: int = 100,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    الحصول على معاملات الحساب البنكي
    Get bank account transactions
    """
    try:
        query = {}
        if bankAccountId:
            query['bankAccountId'] = bankAccountId
        if company:
            query['company'] = company
        
        transactions = await db.bank_transactions.find(query, {'_id': 0}).sort('createdAt', -1).to_list(limit)
        return {'success': True, 'transactions': transactions}
    except Exception as e:
        logger.error(f"Error getting transactions: {e}")
        raise HTTPException(status_code=500, detail=str(e))
