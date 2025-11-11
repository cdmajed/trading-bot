from fastapi import APIRouter, HTTPException, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel
from typing import List, Optional
import logging
import uuid
from datetime import datetime

logger = logging.getLogger(__name__)
router = APIRouter(prefix='/api/accounting', tags=['accounting'])

# Chart of Accounts
class Account(BaseModel):
    id: str = None
    code: str
    name: str
    nameEn: str
    type: str  # asset, liability, equity, revenue, expense
    parentId: Optional[str] = None
    balance: float = 0
    status: str = 'active'

class AccountCreate(BaseModel):
    code: str
    name: str
    nameEn: str
    type: str
    parentId: Optional[str] = None
    balance: float = 0

# Journal Entry
class JournalEntryLine(BaseModel):
    accountId: str
    accountName: str
    debit: float = 0
    credit: float = 0

class JournalEntry(BaseModel):
    id: str = None
    entryNumber: str
    date: str
    description: str
    lines: List[JournalEntryLine]
    status: str = 'pending'  # pending, posted
    createdAt: str = None

class JournalEntryCreate(BaseModel):
    date: str
    description: str
    lines: List[JournalEntryLine]

async def get_db():
    from server import db
    return db

# Chart of Accounts endpoints
@router.get('/accounts', response_model=dict)
async def get_accounts(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        accounts = await db.accounts.find().to_list(1000)
        for account in accounts:
            if '_id' in account:
                account['_id'] = str(account['_id'])
        return {'accounts': accounts}
    except Exception as e:
        logger.error(f"Error fetching accounts: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/accounts', response_model=dict)
async def create_account(account: AccountCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        account_dict = account.dict()
        account_dict['id'] = str(uuid.uuid4())
        account_dict['createdAt'] = datetime.utcnow().isoformat()
        account_dict['status'] = 'active'
        result = await db.accounts.insert_one(account_dict)
        account_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'account': account_dict}
    except Exception as e:
        logger.error(f"Error creating account: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Journal Entries endpoints
@router.get('/entries', response_model=dict)
async def get_journal_entries(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        entries = await db.journal_entries.find().to_list(1000)
        for entry in entries:
            if '_id' in entry:
                entry['_id'] = str(entry['_id'])
        return {'entries': entries}
    except Exception as e:
        logger.error(f"Error fetching journal entries: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/entries', response_model=dict)
async def create_journal_entry(entry_data: JournalEntryCreate, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Validate that debits equal credits
        total_debit = sum(line.debit for line in entry_data.lines)
        total_credit = sum(line.credit for line in entry_data.lines)
        
        if abs(total_debit - total_credit) > 0.01:
            raise HTTPException(status_code=400, detail='Debits must equal credits')
        
        # Generate entry number
        count = await db.journal_entries.count_documents({})
        entry_number = f"JE-{str(count + 1).zfill(5)}"
        
        entry_dict = entry_data.dict()
        entry_dict['id'] = str(uuid.uuid4())
        entry_dict['entryNumber'] = entry_number
        entry_dict['status'] = 'pending'
        entry_dict['createdAt'] = datetime.utcnow().isoformat()
        
        result = await db.journal_entries.insert_one(entry_dict)
        entry_dict['_id'] = str(result.inserted_id)
        return {'success': True, 'entry': entry_dict}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating journal entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put('/entries/{entry_id}/post', response_model=dict)
async def post_journal_entry(entry_id: str, db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        # Get the entry
        entry = await db.journal_entries.find_one({'id': entry_id})
        if not entry:
            raise HTTPException(status_code=404, detail='Entry not found')
        
        if entry['status'] == 'posted':
            raise HTTPException(status_code=400, detail='Entry already posted')
        
        # Update account balances
        for line in entry['lines']:
            account = await db.accounts.find_one({'id': line['accountId']})
            if account:
                # Determine the effect based on account type
                if account['type'] in ['asset', 'expense']:
                    new_balance = account['balance'] + line['debit'] - line['credit']
                else:  # liability, equity, revenue
                    new_balance = account['balance'] + line['credit'] - line['debit']
                
                await db.accounts.update_one(
                    {'id': line['accountId']},
                    {'$set': {'balance': new_balance}}
                )
        
        # Mark entry as posted
        await db.journal_entries.update_one(
            {'id': entry_id},
            {'$set': {'status': 'posted'}}
        )
        
        return {'success': True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error posting journal entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Financial Statements
@router.get('/trial-balance', response_model=dict)
async def get_trial_balance(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        accounts = await db.accounts.find({'status': 'active'}).to_list(1000)
        
        trial_balance = []
        total_debit = 0
        total_credit = 0
        
        for account in accounts:
            if account['balance'] != 0:
                if account['type'] in ['asset', 'expense']:
                    debit = account['balance'] if account['balance'] > 0 else 0
                    credit = abs(account['balance']) if account['balance'] < 0 else 0
                else:
                    credit = account['balance'] if account['balance'] > 0 else 0
                    debit = abs(account['balance']) if account['balance'] < 0 else 0
                
                trial_balance.append({
                    'accountCode': account['code'],
                    'accountName': account['name'],
                    'debit': debit,
                    'credit': credit
                })
                total_debit += debit
                total_credit += credit
        
        return {
            'trialBalance': trial_balance,
            'totalDebit': total_debit,
            'totalCredit': total_credit
        }
    except Exception as e:
        logger.error(f"Error generating trial balance: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/income-statement', response_model=dict)
async def get_income_statement(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        accounts = await db.accounts.find({'status': 'active'}).to_list(1000)
        
        total_revenue = sum(acc['balance'] for acc in accounts if acc['type'] == 'revenue')
        total_expenses = sum(acc['balance'] for acc in accounts if acc['type'] == 'expense')
        net_income = total_revenue - total_expenses
        
        revenues = [{'code': acc['code'], 'name': acc['name'], 'amount': acc['balance']} 
                    for acc in accounts if acc['type'] == 'revenue' and acc['balance'] != 0]
        expenses = [{'code': acc['code'], 'name': acc['name'], 'amount': acc['balance']} 
                    for acc in accounts if acc['type'] == 'expense' and acc['balance'] != 0]
        
        return {
            'revenues': revenues,
            'totalRevenue': total_revenue,
            'expenses': expenses,
            'totalExpenses': total_expenses,
            'netIncome': net_income
        }
    except Exception as e:
        logger.error(f"Error generating income statement: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/balance-sheet', response_model=dict)
async def get_balance_sheet(db: AsyncIOMotorDatabase = Depends(get_db)):
    try:
        accounts = await db.accounts.find({'status': 'active'}).to_list(1000)
        
        assets = [{'code': acc['code'], 'name': acc['name'], 'amount': acc['balance']} 
                  for acc in accounts if acc['type'] == 'asset' and acc['balance'] != 0]
        liabilities = [{'code': acc['code'], 'name': acc['name'], 'amount': acc['balance']} 
                       for acc in accounts if acc['type'] == 'liability' and acc['balance'] != 0]
        equity = [{'code': acc['code'], 'name': acc['name'], 'amount': acc['balance']} 
                  for acc in accounts if acc['type'] == 'equity' and acc['balance'] != 0]
        
        total_assets = sum(acc['balance'] for acc in accounts if acc['type'] == 'asset')
        total_liabilities = sum(acc['balance'] for acc in accounts if acc['type'] == 'liability')
        total_equity = sum(acc['balance'] for acc in accounts if acc['type'] == 'equity')
        
        return {
            'assets': assets,
            'totalAssets': total_assets,
            'liabilities': liabilities,
            'totalLiabilities': total_liabilities,
            'equity': equity,
            'totalEquity': total_equity
        }
    except Exception as e:
        logger.error(f"Error generating balance sheet: {e}")
        raise HTTPException(status_code=500, detail=str(e))
