from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Import routes
from routes import auth, customers, suppliers, products, invoices, dashboard, employees, assets, accounting, companies, roles, settings, fuel_station, users, banking, inventory, licenses

# Include routers
app.include_router(auth.router)
app.include_router(customers.router)
app.include_router(suppliers.router)
app.include_router(products.router)
app.include_router(invoices.router)
app.include_router(dashboard.router)
app.include_router(employees.router)
app.include_router(assets.router)
app.include_router(accounting.router)
app.include_router(companies.router)
app.include_router(roles.router)
app.include_router(settings.router)
app.include_router(fuel_station.router)
app.include_router(users.router)
app.include_router(banking.router)
app.include_router(inventory.router)
app.include_router(licenses.router)

# Health check endpoint
@app.get("/api/")
async def root():
    return {"message": "Smacc Accounting API is running"}

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()