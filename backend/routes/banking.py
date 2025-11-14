"""
مسارات إدارة الحسابات البنكية وترحيل المبيعات
Banking and Card Sales Transfer Routes
"""

from fastapi import APIRouter, HTTPException, Depends, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime, timezone
from typing import List, Optional
import logging

from models_bank import (
    BankAccount, BankAccountCreate, BankAccountUpdate,
    BankTransfer, BankTransferCreate, BankTransferUpdate,
    BankTransaction
)

router = APIRouter(prefix="/api/banking", tags=["Banking"])
logger = logging.getLogger(__name__)

async def get_db():
    from server import db
    return db


# ============ Bank Accounts CRUD ============

@router.post("/accounts", response_model=BankAccount, status_code=status.HTTP_201_CREATED)
async def create_bank_account(account: BankAccountCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    إنشاء حساب بنكي جديد
    Create a new bank account
    """
    try:
        account_dict = account.dict()
        account_dict['currentBalance'] = account_dict.get('initialBalance', 0)
        account_dict['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        # إنشاء معرف فريد
        import uuid
        account_dict['id'] = str(uuid.uuid4())
        
        result = await db.bank_accounts.insert_one(account_dict)
        
        # تسجيل معاملة الرصيد الافتتاحي إذا كان أكبر من صفر
        if account_dict.get('initialBalance', 0) > 0:
            transaction = {
                'id': str(uuid.uuid4()),
                'bankAccountId': account_dict['id'],
                'company': account_dict['company'],
                'transactionDate': datetime.now(timezone.utc).isoformat(),
                'transactionType': 'deposit',
                'amount': account_dict['initialBalance'],
                'description': 'الرصيد الافتتاحي - Opening Balance',
                'referenceNumber': None,
                'balanceAfter': account_dict['currentBalance'],
                'createdBy': 'system',
                'createdAt': datetime.now(timezone.utc).isoformat()
            }
            await db.bank_transactions.insert_one(transaction)
        
        created_account = await db.bank_accounts.find_one({"id": account_dict['id']}, {"_id": 0})
        return created_account
        
    except Exception as e:
        logger.error(f"Error creating bank account: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء الحساب البنكي: {str(e)}")


@router.get("/accounts", response_model=List[BankAccount])
async def get_bank_accounts(
    company: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    جلب جميع الحسابات البنكية
    Get all bank accounts with optional filters
    """
    try:
        query = {}
        if company:
            query['company'] = company
        if status:
            query['status'] = status
            
        accounts = await db.bank_accounts.find(query, {"_id": 0}).to_list(1000)
        return accounts
        
    except Exception as e:
        logger.error(f"Error fetching bank accounts: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب الحسابات البنكية: {str(e)}")


@router.get("/accounts/{account_id}", response_model=BankAccount)
async def get_bank_account(account_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب حساب بنكي محدد
    Get a specific bank account
    """
    try:
        account = await db.bank_accounts.find_one({"id": account_id}, {"_id": 0})
        if not account:
            raise HTTPException(status_code=404, detail="الحساب البنكي غير موجود")
        return account
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching bank account: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب الحساب البنكي: {str(e)}")


@router.put("/accounts/{account_id}", response_model=BankAccount)
async def update_bank_account(
    account_id: str,
    account_update: BankAccountUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    تحديث حساب بنكي
    Update a bank account
    """
    try:
        # التحقق من وجود الحساب
        existing_account = await db.bank_accounts.find_one({"id": account_id}, {"_id": 0})
        if not existing_account:
            raise HTTPException(status_code=404, detail="الحساب البنكي غير موجود")
        
        # تحديث البيانات
        update_data = {k: v for k, v in account_update.dict().items() if v is not None}
        
        if update_data:
            await db.bank_accounts.update_one(
                {"id": account_id},
                {"$set": update_data}
            )
        
        updated_account = await db.bank_accounts.find_one({"id": account_id}, {"_id": 0})
        return updated_account
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating bank account: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في تحديث الحساب البنكي: {str(e)}")


@router.delete("/accounts/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_bank_account(account_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    حذف حساب بنكي
    Delete a bank account
    """
    try:
        # التحقق من وجود الحساب
        existing_account = await db.bank_accounts.find_one({"id": account_id}, {"_id": 0})
        if not existing_account:
            raise HTTPException(status_code=404, detail="الحساب البنكي غير موجود")
        
        # التحقق من عدم وجود معاملات مرتبطة
        transactions_count = await db.bank_transactions.count_documents({"bankAccountId": account_id})
        if transactions_count > 0:
            raise HTTPException(
                status_code=400,
                detail=f"لا يمكن حذف الحساب لوجود {transactions_count} معاملة مرتبطة به"
            )
        
        await db.bank_accounts.delete_one({"id": account_id})
        return None
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting bank account: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في حذف الحساب البنكي: {str(e)}")


# ============ Bank Transfers (Card Sales) ============

@router.post("/transfers", response_model=BankTransfer, status_code=status.HTTP_201_CREATED)
async def create_bank_transfer(transfer: BankTransferCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    ترحيل مبيعات الشبكة (البطاقة) إلى حساب بنكي
    Transfer card sales to bank account
    """
    try:
        # التحقق من وجود الحساب البنكي
        bank_account = await db.bank_accounts.find_one({"id": transfer.bankAccountId}, {"_id": 0})
        if not bank_account:
            raise HTTPException(status_code=404, detail="الحساب البنكي غير موجود")
        
        # حساب المبلغ الفعلي بعد العمولة
        actual_amount = transfer.actualAmount if transfer.actualAmount is not None else (transfer.amount - transfer.bankFees)
        
        # إنشاء سجل الترحيل
        import uuid
        transfer_dict = transfer.dict()
        transfer_dict['id'] = str(uuid.uuid4())
        transfer_dict['actualAmount'] = actual_amount
        transfer_dict['status'] = 'pending'
        transfer_dict['createdAt'] = datetime.now(timezone.utc).isoformat()
        
        await db.bank_transfers.insert_one(transfer_dict)
        
        # تسجيل المعاملة البنكية
        new_balance = bank_account['currentBalance'] + actual_amount
        transaction = {
            'id': str(uuid.uuid4()),
            'bankAccountId': transfer.bankAccountId,
            'company': transfer.company,
            'transactionDate': transfer.transferDate,
            'transactionType': 'card_sales',
            'amount': actual_amount,
            'description': f'ترحيل مبيعات الشبكة من {transfer.salesPeriodStart} إلى {transfer.salesPeriodEnd}',
            'referenceNumber': transfer.referenceNumber,
            'relatedTransferId': transfer_dict['id'],
            'balanceAfter': new_balance,
            'createdBy': transfer.createdBy,
            'createdAt': datetime.now(timezone.utc).isoformat()
        }
        await db.bank_transactions.insert_one(transaction)
        
        # تحديث رصيد البنك
        await db.bank_accounts.update_one(
            {"id": transfer.bankAccountId},
            {"$set": {"currentBalance": new_balance}}
        )
        
        # تحديث حالة الترحيل إلى مكتمل
        await db.bank_transfers.update_one(
            {"id": transfer_dict['id']},
            {"$set": {"status": "completed"}}
        )
        
        created_transfer = await db.bank_transfers.find_one({"id": transfer_dict['id']}, {"_id": 0})
        return created_transfer
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating bank transfer: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء الترحيل: {str(e)}")


@router.get("/transfers", response_model=List[BankTransfer])
async def get_bank_transfers(
    bank_account_id: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    جلب جميع عمليات الترحيل
    Get all bank transfers with optional filters
    """
    try:
        query = {}
        if bank_account_id:
            query['bankAccountId'] = bank_account_id
        if status:
            query['status'] = status
            
        transfers = await db.bank_transfers.find(query, {"_id": 0}).sort("createdAt", -1).to_list(1000)
        return transfers
        
    except Exception as e:
        logger.error(f"Error fetching bank transfers: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب الترحيلات: {str(e)}")


@router.get("/transfers/{transfer_id}", response_model=BankTransfer)
async def get_bank_transfer(transfer_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب عملية ترحيل محددة
    Get a specific bank transfer
    """
    try:
        transfer = await db.bank_transfers.find_one({"id": transfer_id}, {"_id": 0})
        if not transfer:
            raise HTTPException(status_code=404, detail="عملية الترحيل غير موجودة")
        return transfer
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching bank transfer: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب الترحيل: {str(e)}")


@router.put("/transfers/{transfer_id}", response_model=BankTransfer)
async def update_bank_transfer(
    transfer_id: str,
    transfer_update: BankTransferUpdate,
    db: AsyncIOMotorDatabase = Depends(get_db)
):
    """
    تحديث عملية ترحيل
    Update a bank transfer
    """
    try:
        # التحقق من وجود الترحيل
        existing_transfer = await db.bank_transfers.find_one({"id": transfer_id}, {"_id": 0})
        if not existing_transfer:
            raise HTTPException(status_code=404, detail="عملية الترحيل غير موجودة")
        
        # تحديث البيانات
        update_data = {k: v for k, v in transfer_update.dict().items() if v is not None}
        
        if update_data:
            await db.bank_transfers.update_one(
                {"id": transfer_id},
                {"$set": update_data}
            )
        
        updated_transfer = await db.bank_transfers.find_one({"id": transfer_id}, {"_id": 0})
        return updated_transfer
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating bank transfer: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في تحديث الترحيل: {str(e)}")


# ============ Bank Transactions ============

@router.get("/transactions/{bank_account_id}", response_model=List[BankTransaction])
async def get_bank_transactions(bank_account_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    جلب جميع المعاملات البنكية لحساب معين
    Get all transactions for a specific bank account
    """
    try:
        transactions = await db.bank_transactions.find(
            {"bankAccountId": bank_account_id},
            {"_id": 0}
        ).sort("createdAt", -1).to_list(1000)
        
        return transactions
        
    except Exception as e:
        logger.error(f"Error fetching bank transactions: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب المعاملات البنكية: {str(e)}")


# ============ Dashboard / Summary ============

@router.get("/summary")
async def get_banking_summary(company: Optional[str] = None, db: AsyncIOMotorDatabase = Depends(get_db)):
    """
    ملخص الحسابات البنكية
    Banking summary with total balance and accounts count
    """
    try:
        query = {}
        if company:
            query['company'] = company
        
        # حساب إجمالي الأرصدة
        accounts = await db.bank_accounts.find(query, {"_id": 0}).to_list(1000)
        
        total_balance = sum(acc.get('currentBalance', 0) for acc in accounts if acc.get('status', 'active') == 'active')
        active_accounts = len([acc for acc in accounts if acc.get('status', 'active') == 'active'])
        
        # عمليات الترحيل المعلقة
        pending_transfers = await db.bank_transfers.count_documents({"status": "pending"})
        
        return {
            'totalBalance': total_balance,
            'activeAccounts': active_accounts,
            'totalAccounts': len(accounts),
            'pendingTransfers': pending_transfers,
            'accounts': accounts
        }
        
    except Exception as e:
        logger.error(f"Error fetching banking summary: {e}")
        raise HTTPException(status_code=500, detail=f"خطأ في جلب ملخص البنوك: {str(e)}")
