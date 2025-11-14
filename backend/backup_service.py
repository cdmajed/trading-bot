"""
خدمة النسخ الاحتياطي التلقائي لقاعدة البيانات
Automatic Database Backup Service
"""

import os
import subprocess
from datetime import datetime, timezone
from pathlib import Path
import logging
import schedule
import time

logger = logging.getLogger(__name__)

# إعدادات النسخ الاحتياطي
BACKUP_DIR = Path("/app/backups")
MONGO_URI = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "doos"
MAX_BACKUPS = 30  # الاحتفاظ بآخر 30 نسخة احتياطية

# إنشاء مجلد النسخ الاحتياطي
BACKUP_DIR.mkdir(exist_ok=True)


def create_backup():
    """
    إنشاء نسخة احتياطية من قاعدة البيانات
    Create database backup
    """
    try:
        # اسم الملف بالتاريخ والوقت
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        backup_file = BACKUP_DIR / f"backup_{timestamp}"
        
        # تنفيذ النسخ الاحتياطي
        logger.info(f"Creating backup: {backup_file}")
        
        cmd = [
            "mongodump",
            "--uri", MONGO_URI,
            "--db", DB_NAME,
            "--out", str(backup_file),
            "--gzip"
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            logger.info(f"✅ Backup created successfully: {backup_file}")
            cleanup_old_backups()
            return True
        else:
            logger.error(f"❌ Backup failed: {result.stderr}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Backup error: {e}")
        return False


def cleanup_old_backups():
    """
    حذف النسخ الاحتياطية القديمة والاحتفاظ بآخر MAX_BACKUPS
    Delete old backups and keep only the last MAX_BACKUPS
    """
    try:
        backups = sorted(BACKUP_DIR.glob("backup_*"), key=os.path.getmtime)
        
        if len(backups) > MAX_BACKUPS:
            for backup in backups[:-MAX_BACKUPS]:
                logger.info(f"Deleting old backup: {backup}")
                subprocess.run(["rm", "-rf", str(backup)])
                
    except Exception as e:
        logger.error(f"Error cleaning up old backups: {e}")


def restore_backup(backup_name):
    """
    استرجاع نسخة احتياطية
    Restore from backup
    
    Args:
        backup_name: اسم مجلد النسخة الاحتياطية (مثل: backup_20250114_120000)
    """
    try:
        backup_path = BACKUP_DIR / backup_name / DB_NAME
        
        if not backup_path.exists():
            logger.error(f"Backup not found: {backup_path}")
            return False
        
        logger.info(f"Restoring backup: {backup_name}")
        
        cmd = [
            "mongorestore",
            "--uri", MONGO_URI,
            "--db", DB_NAME,
            "--gzip",
            "--drop",  # حذف البيانات الحالية قبل الاسترجاع
            str(backup_path)
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            logger.info(f"✅ Backup restored successfully: {backup_name}")
            return True
        else:
            logger.error(f"❌ Restore failed: {result.stderr}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Restore error: {e}")
        return False


def list_backups():
    """
    عرض جميع النسخ الاحتياطية المتاحة
    List all available backups
    """
    try:
        backups = sorted(BACKUP_DIR.glob("backup_*"), key=os.path.getmtime, reverse=True)
        
        backup_list = []
        for backup in backups:
            stat = backup.stat()
            backup_list.append({
                "name": backup.name,
                "created": datetime.fromtimestamp(stat.st_ctime).isoformat(),
                "size_mb": round(stat.st_size / (1024 * 1024), 2)
            })
        
        return backup_list
        
    except Exception as e:
        logger.error(f"Error listing backups: {e}")
        return []


def schedule_automatic_backups():
    """
    جدولة النسخ الاحتياطي التلقائي
    Schedule automatic backups
    """
    # نسخ احتياطي كل 6 ساعات
    schedule.every(6).hours.do(create_backup)
    
    # نسخ احتياطي يومي في الساعة 2 صباحاً
    schedule.every().day.at("02:00").do(create_backup)
    
    logger.info("✅ Automatic backup scheduler started")
    logger.info("📅 Backups will run every 6 hours and daily at 2:00 AM")
    
    # إنشاء أول نسخة احتياطية فوراً
    create_backup()
    
    # تشغيل الجدولة
    while True:
        schedule.run_pending()
        time.sleep(60)  # فحص كل دقيقة


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    print("🚀 Starting backup service...")
    schedule_automatic_backups()
