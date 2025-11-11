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
    
    print("Database initialization complete!")
    client.close()

if __name__ == "__main__":
    asyncio.run(init_database())
