import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def init_database():
    # Connect to MongoDB
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    print("Initializing database with sample data...")
    
    # Clear existing data
    await db.customers.delete_many({})
    await db.suppliers.delete_many({})
    await db.products.delete_many({})
    await db.invoices.delete_many({})
    
    # Add customers
    customers = [
        {'id': '1', 'name': 'محمد علي', 'email': 'mohammed@example.com', 'phone': '+966501234567', 'balance': 15000, 'status': 'active'},
        {'id': '2', 'name': 'سارة أحمد', 'email': 'sara@example.com', 'phone': '+966502345678', 'balance': 8500, 'status': 'active'},
        {'id': '3', 'name': 'خالد عبدالله', 'email': 'khaled@example.com', 'phone': '+966503456789', 'balance': -2000, 'status': 'inactive'},
        {'id': '4', 'name': 'فاطمة حسن', 'email': 'fatima@example.com', 'phone': '+966504567890', 'balance': 12000, 'status': 'active'},
        {'id': '5', 'name': 'عمر يوسف', 'email': 'omar@example.com', 'phone': '+966505678901', 'balance': 5000, 'status': 'active'}
    ]
    await db.customers.insert_many(customers)
    print(f"Added {len(customers)} customers")
    
    # Add suppliers
    suppliers = [
        {'id': '1', 'name': 'مؤسسة الإمداد', 'email': 'supply@example.com', 'phone': '+966511234567', 'balance': 25000, 'status': 'active'},
        {'id': '2', 'name': 'شركة التوريدات الحديثة', 'email': 'modern@example.com', 'phone': '+966512345678', 'balance': 18000, 'status': 'active'},
        {'id': '3', 'name': 'مصنع الجودة', 'email': 'quality@example.com', 'phone': '+966513456789', 'balance': 32000, 'status': 'active'}
    ]
    await db.suppliers.insert_many(suppliers)
    print(f"Added {len(suppliers)} suppliers")
    
    # Add products
    products = [
        {'id': '1', 'name': 'لابتوب HP', 'sku': 'LAP-001', 'category': 'إلكترونيات', 'quantity': 15, 'price': 3500, 'cost': 2800, 'minStock': 5},
        {'id': '2', 'name': 'طابعة Canon', 'sku': 'PRT-001', 'category': 'إلكترونيات', 'quantity': 8, 'price': 1200, 'cost': 900, 'minStock': 3},
        {'id': '3', 'name': 'مكتب خشبي', 'sku': 'FUR-001', 'category': 'أثاث', 'quantity': 12, 'price': 2500, 'cost': 1800, 'minStock': 5},
        {'id': '4', 'name': 'كرسي مكتب', 'sku': 'FUR-002', 'category': 'أثاث', 'quantity': 25, 'price': 800, 'cost': 500, 'minStock': 10},
        {'id': '5', 'name': 'شاشة Samsung 27\"', 'sku': 'MON-001', 'category': 'إلكترونيات', 'quantity': 20, 'price': 1500, 'cost': 1100, 'minStock': 8}
    ]
    await db.products.insert_many(products)
    print(f"Added {len(products)} products")
    
    # Add invoices
    invoices = [
        {
            'id': '1',
            'invoiceNumber': 'INV-001',
            'type': 'sale',
            'customer': 'محمد علي',
            'date': '2025-01-10',
            'total': 7000,
            'status': 'paid',
            'items': [{'product': 'لابتوب HP', 'quantity': 2, 'price': 3500}]
        },
        {
            'id': '2',
            'invoiceNumber': 'INV-002',
            'type': 'sale',
            'customer': 'سارة أحمد',
            'date': '2025-01-09',
            'total': 2400,
            'status': 'pending',
            'items': [{'product': 'طابعة Canon', 'quantity': 2, 'price': 1200}]
        },
        {
            'id': '3',
            'invoiceNumber': 'INV-003',
            'type': 'purchase',
            'customer': 'مؤسسة الإمداد',
            'date': '2025-01-08',
            'total': 14000,
            'status': 'paid',
            'items': [{'product': 'لابتوب HP', 'quantity': 5, 'price': 2800}]
        }
    ]
    await db.invoices.insert_many(invoices)
    print(f"Added {len(invoices)} invoices")
    
    # Add employees
    await db.employees.delete_many({})
    employees = [
        {'id': '1', 'name': 'أحمد محمد', 'email': 'ahmed@company.com', 'phone': '+966501111111', 'position': 'مدير مالي', 'department': 'المالية', 'salary': 15000, 'hireDate': '2023-01-15', 'status': 'active'},
        {'id': '2', 'name': 'فاطمة علي', 'email': 'fatima@company.com', 'phone': '+966502222222', 'position': 'محاسب', 'department': 'المحاسبة', 'salary': 8000, 'hireDate': '2023-03-20', 'status': 'active'},
        {'id': '3', 'name': 'خالد حسن', 'email': 'khaled@company.com', 'phone': '+966503333333', 'position': 'مدير مبيعات', 'department': 'المبيعات', 'salary': 12000, 'hireDate': '2022-11-10', 'status': 'active'}
    ]
    await db.employees.insert_many(employees)
    print(f"Added {len(employees)} employees")
    
    # Add assets
    await db.assets.delete_many({})
    assets = [
        {'id': '1', 'name': 'سيارة هيونداي', 'category': 'سيارات', 'purchaseDate': '2023-01-01', 'purchasePrice': 80000, 'currentValue': 70000, 'depreciation': 10000, 'location': 'المكتب الرئيسي', 'status': 'active'},
        {'id': '2', 'name': 'أجهزة كمبيوتر (10)', 'category': 'معدات تقنية', 'purchaseDate': '2023-06-15', 'purchasePrice': 35000, 'currentValue': 30000, 'depreciation': 5000, 'location': 'قسم تقنية المعلومات', 'status': 'active'},
        {'id': '3', 'name': 'أثاث مكتبي', 'category': 'أثاث', 'purchaseDate': '2022-12-01', 'purchasePrice': 50000, 'currentValue': 42000, 'depreciation': 8000, 'location': 'الطابق الأول', 'status': 'active'}
    ]
    await db.assets.insert_many(assets)
    print(f"Added {len(assets)} assets")
    
    # Add chart of accounts
    await db.accounts.delete_many({})
    accounts = [
        {'id': '1', 'code': '1000', 'name': 'الأصول', 'nameEn': 'Assets', 'type': 'asset', 'balance': 0, 'status': 'active'},
        {'id': '2', 'code': '1100', 'name': 'الأصول المتداولة', 'nameEn': 'Current Assets', 'type': 'asset', 'parentId': '1', 'balance': 0, 'status': 'active'},
        {'id': '3', 'code': '1110', 'name': 'النقدية', 'nameEn': 'Cash', 'type': 'asset', 'parentId': '2', 'balance': 50000, 'status': 'active'},
        {'id': '4', 'code': '1120', 'name': 'البنك', 'nameEn': 'Bank', 'type': 'asset', 'parentId': '2', 'balance': 200000, 'status': 'active'},
        {'id': '5', 'code': '2000', 'name': 'الخصوم', 'nameEn': 'Liabilities', 'type': 'liability', 'balance': 0, 'status': 'active'},
        {'id': '6', 'code': '3000', 'name': 'حقوق الملكية', 'nameEn': 'Equity', 'type': 'equity', 'balance': 0, 'status': 'active'},
        {'id': '7', 'code': '4000', 'name': 'الإيرادات', 'nameEn': 'Revenue', 'type': 'revenue', 'balance': 0, 'status': 'active'},
        {'id': '8', 'code': '5000', 'name': 'المصروفات', 'nameEn': 'Expenses', 'type': 'expense', 'balance': 0, 'status': 'active'}
    ]
    await db.accounts.insert_many(accounts)
    print(f"Added {len(accounts)} accounts")
    
    # Add default roles
    await db.roles.delete_many({})
    roles = [
        {
            'id': '1',
            'name': 'مدير النظام',
            'nameEn': 'System Administrator',
            'description': 'صلاحيات كاملة على جميع الأقسام',
            'permissions': [
                {'module': 'dashboard', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'customers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'suppliers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'products', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'invoices', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'employees', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'assets', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'accounting', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'reports', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'settings', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True}
            ],
            'status': 'active'
        },
        {
            'id': '2',
            'name': 'محاسب',
            'nameEn': 'Accountant',
            'description': 'صلاحيات المحاسبة والتقارير المالية',
            'permissions': [
                {'module': 'dashboard', 'canView': True, 'canAdd': False, 'canEdit': False, 'canDelete': False},
                {'module': 'customers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'suppliers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'invoices', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'accounting', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'reports', 'canView': True, 'canAdd': False, 'canEdit': False, 'canDelete': False}
            ],
            'status': 'active'
        }
    ]
    await db.roles.insert_many(roles)
    print(f"Added {len(roles)} roles")
    
    # Add default company
    await db.companies.delete_many({})
    companies = [
        {
            'id': '1',
            'name': 'شركة النجاح التجارية',
            'nameEn': 'Success Trading Company',
            'commercialRegister': '1234567890',
            'taxNumber': '300123456789003',
            'email': 'info@success.com',
            'phone': '+966501234567',
            'address': 'شارع الملك فهد',
            'city': 'الرياض',
            'country': 'السعودية',
            'status': 'active'
        }
    ]
    await db.companies.insert_many(companies)
    print(f"Added {len(companies)} companies")
    
    print("Database initialization complete!")
    client.close()

if __name__ == "__main__":
    asyncio.run(init_database())

    # Add default roles
    await db.roles.delete_many({})
    roles = [
        {
            'id': '1',
            'name': 'مدير النظام',
            'nameEn': 'System Administrator',
            'description': 'صلاحيات كاملة على جميع الأقسام',
            'permissions': [
                {'module': 'dashboard', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'customers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'suppliers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'products', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'invoices', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'employees', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'assets', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'accounting', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'reports', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True},
                {'module': 'settings', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': True}
            ],
            'status': 'active'
        },
        {
            'id': '2',
            'name': 'محاسب',
            'nameEn': 'Accountant',
            'description': 'صلاحيات المحاسبة والتقارير المالية',
            'permissions': [
                {'module': 'dashboard', 'canView': True, 'canAdd': False, 'canEdit': False, 'canDelete': False},
                {'module': 'customers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'suppliers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'invoices', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'accounting', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'reports', 'canView': True, 'canAdd': False, 'canEdit': False, 'canDelete': False}
            ],
            'status': 'active'
        },
        {
            'id': '3',
            'name': 'موظف مبيعات',
            'nameEn': 'Sales Employee',
            'description': 'صلاحيات المبيعات والعملاء فقط',
            'permissions': [
                {'module': 'dashboard', 'canView': True, 'canAdd': False, 'canEdit': False, 'canDelete': False},
                {'module': 'customers', 'canView': True, 'canAdd': True, 'canEdit': True, 'canDelete': False},
                {'module': 'products', 'canView': True, 'canAdd': False, 'canEdit': False, 'canDelete': False},
                {'module': 'invoices', 'canView': True, 'canAdd': True, 'canEdit': False, 'canDelete': False}
            ],
            'status': 'active'
        }
    ]
    await db.roles.insert_many(roles)
    print(f"Added {len(roles)} roles")
    
    # Add default company
    await db.companies.delete_many({})
    companies = [
        {
            'id': '1',
            'name': 'شركة النجاح التجارية',
            'nameEn': 'Success Trading Company',
            'commercialRegister': '1234567890',
            'taxNumber': '300123456789003',
            'email': 'info@success.com',
            'phone': '+966501234567',
            'address': 'شارع الملك فهد',
            'city': 'الرياض',
            'country': 'السعودية',
            'status': 'active'
        }
    ]
    await db.companies.insert_many(companies)
    print(f"Added {len(companies)} companies")
