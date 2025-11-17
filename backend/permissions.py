"""
نظام الصلاحيات لمحطة الوقود
Fuel Station Permissions System
"""

# تعريف جميع الصلاحيات المتاحة
# Available Permissions Definition

class FuelStationPermissions:
    """صلاحيات محطة الوقود"""
    
    # صلاحيات المبيعات والفواتير
    REGISTER_SALES = "register_sales"  # تسجيل المبيعات
    ISSUE_INVOICES = "issue_invoices"  # إصدار الفواتير
    VIEW_SALES_HISTORY = "view_sales_history"  # عرض سجل المبيعات
    DELETE_SALES = "delete_sales"  # حذف المبيعات
    EDIT_SALES = "edit_sales"  # تعديل المبيعات
    
    # صلاحيات الورديات
    OPEN_SHIFT = "open_shift"  # فتح وردية
    CLOSE_SHIFT = "close_shift"  # إغلاق وردية
    VIEW_SHIFTS = "view_shifts"  # عرض الورديات
    
    # صلاحيات الإدارة
    MANAGE_PUMPS = "manage_pumps"  # إدارة المضخات
    MANAGE_TANKS = "manage_tanks"  # إدارة الخزانات
    MANAGE_FUEL_TYPES = "manage_fuel_types"  # إدارة أنواع الوقود
    MANAGE_PURCHASES = "manage_purchases"  # إدارة المشتريات
    
    # صلاحيات العملاء
    MANAGE_CUSTOMERS = "manage_customers"  # إدارة العملاء الآجل
    VIEW_CUSTOMERS = "view_customers"  # عرض العملاء
    
    # صلاحيات التقارير
    VIEW_REPORTS = "view_reports"  # عرض التقارير
    EXPORT_REPORTS = "export_reports"  # تصدير التقارير
    VIEW_FINANCIAL_REPORTS = "view_financial_reports"  # عرض التقارير المالية
    
    # صلاحيات البنوك والمالية
    MANAGE_BANK_ACCOUNTS = "manage_bank_accounts"  # إدارة الحسابات البنكية
    VIEW_BANK_ACCOUNTS = "view_bank_accounts"  # عرض الحسابات البنكية
    TRANSFER_CARD_SALES = "transfer_card_sales"  # ترحيل مبيعات الشبكة
    VIEW_CASH_SUMMARY = "view_cash_summary"  # عرض ملخص الكاش
    VIEW_CREDIT_SUMMARY = "view_credit_summary"  # عرض ملخص الآجل
    
    # صلاحيات الرخص والسجلات
    MANAGE_LICENSES = "manage_licenses"  # إدارة الرخص والسجلات
    VIEW_LICENSES = "view_licenses"  # عرض الرخص والسجلات


# الصلاحيات الافتراضية لكل دور
DEFAULT_ROLE_PERMISSIONS = {
    "admin": "all",  # المدير له صلاحيات كاملة
    
    "fuel_station_employee": [
        FuelStationPermissions.REGISTER_SALES,
        FuelStationPermissions.ISSUE_INVOICES,
        FuelStationPermissions.VIEW_SALES_HISTORY,
        FuelStationPermissions.OPEN_SHIFT,
        FuelStationPermissions.CLOSE_SHIFT,
        FuelStationPermissions.VIEW_SHIFTS,
        FuelStationPermissions.VIEW_CUSTOMERS,
    ],
    
    "accountant": [
        FuelStationPermissions.VIEW_SALES_HISTORY,
        FuelStationPermissions.VIEW_SHIFTS,
        FuelStationPermissions.MANAGE_CUSTOMERS,
        FuelStationPermissions.VIEW_CUSTOMERS,
        FuelStationPermissions.VIEW_REPORTS,
        FuelStationPermissions.EXPORT_REPORTS,
        FuelStationPermissions.VIEW_FINANCIAL_REPORTS,
    ],
}


# قائمة جميع الصلاحيات مع الوصف
ALL_PERMISSIONS = {
    # المبيعات والفواتير
    FuelStationPermissions.REGISTER_SALES: {
        "name_ar": "تسجيل المبيعات",
        "name_en": "Register Sales",
        "category": "sales"
    },
    FuelStationPermissions.ISSUE_INVOICES: {
        "name_ar": "إصدار الفواتير",
        "name_en": "Issue Invoices",
        "category": "sales"
    },
    FuelStationPermissions.VIEW_SALES_HISTORY: {
        "name_ar": "عرض سجل المبيعات",
        "name_en": "View Sales History",
        "category": "sales"
    },
    FuelStationPermissions.DELETE_SALES: {
        "name_ar": "حذف المبيعات",
        "name_en": "Delete Sales",
        "category": "sales"
    },
    FuelStationPermissions.EDIT_SALES: {
        "name_ar": "تعديل المبيعات",
        "name_en": "Edit Sales",
        "category": "sales"
    },
    
    # الورديات
    FuelStationPermissions.OPEN_SHIFT: {
        "name_ar": "فتح وردية",
        "name_en": "Open Shift",
        "category": "shifts"
    },
    FuelStationPermissions.CLOSE_SHIFT: {
        "name_ar": "إغلاق وردية",
        "name_en": "Close Shift",
        "category": "shifts"
    },
    FuelStationPermissions.VIEW_SHIFTS: {
        "name_ar": "عرض الورديات",
        "name_en": "View Shifts",
        "category": "shifts"
    },
    
    # الإدارة
    FuelStationPermissions.MANAGE_PUMPS: {
        "name_ar": "إدارة المضخات",
        "name_en": "Manage Pumps",
        "category": "management"
    },
    FuelStationPermissions.MANAGE_TANKS: {
        "name_ar": "إدارة الخزانات",
        "name_en": "Manage Tanks",
        "category": "management"
    },
    FuelStationPermissions.MANAGE_FUEL_TYPES: {
        "name_ar": "إدارة أنواع الوقود",
        "name_en": "Manage Fuel Types",
        "category": "management"
    },
    FuelStationPermissions.MANAGE_PURCHASES: {
        "name_ar": "إدارة المشتريات",
        "name_en": "Manage Purchases",
        "category": "management"
    },
    
    # العملاء
    FuelStationPermissions.MANAGE_CUSTOMERS: {
        "name_ar": "إدارة العملاء",
        "name_en": "Manage Customers",
        "category": "customers"
    },
    FuelStationPermissions.VIEW_CUSTOMERS: {
        "name_ar": "عرض العملاء",
        "name_en": "View Customers",
        "category": "customers"
    },
    
    # التقارير
    FuelStationPermissions.VIEW_REPORTS: {
        "name_ar": "عرض التقارير",
        "name_en": "View Reports",
        "category": "reports"
    },
    FuelStationPermissions.EXPORT_REPORTS: {
        "name_ar": "تصدير التقارير",
        "name_en": "Export Reports",
        "category": "reports"
    },
    FuelStationPermissions.VIEW_FINANCIAL_REPORTS: {
        "name_ar": "عرض التقارير المالية",
        "name_en": "View Financial Reports",
        "category": "reports"
    },
    
    # البنوك والمالية
    FuelStationPermissions.MANAGE_BANK_ACCOUNTS: {
        "name_ar": "إدارة الحسابات البنكية",
        "name_en": "Manage Bank Accounts",
        "category": "banking"
    },
    FuelStationPermissions.VIEW_BANK_ACCOUNTS: {
        "name_ar": "عرض الحسابات البنكية",
        "name_en": "View Bank Accounts",
        "category": "banking"
    },
    FuelStationPermissions.TRANSFER_CARD_SALES: {
        "name_ar": "ترحيل مبيعات الشبكة",
        "name_en": "Transfer Card Sales",
        "category": "banking"
    },
    FuelStationPermissions.VIEW_CASH_SUMMARY: {
        "name_ar": "عرض ملخص الكاش",
        "name_en": "View Cash Summary",
        "category": "financial"
    },
    FuelStationPermissions.VIEW_CREDIT_SUMMARY: {
        "name_ar": "عرض ملخص الآجل",
        "name_en": "View Credit Summary",
        "category": "financial"
    },
    
    # الرخص والسجلات
    FuelStationPermissions.MANAGE_LICENSES: {
        "name_ar": "إدارة الرخص والسجلات",
        "name_en": "Manage Licenses",
        "category": "licenses"
    },
    FuelStationPermissions.VIEW_LICENSES: {
        "name_ar": "عرض الرخص والسجلات",
        "name_en": "View Licenses",
        "category": "licenses"
    },
}


# دالة للتحقق من الصلاحيات
def has_permission(user_role: str, user_permissions: list, required_permission: str) -> bool:
    """
    التحقق من امتلاك المستخدم للصلاحية المطلوبة
    Check if user has the required permission
    
    Args:
        user_role: دور المستخدم (admin, accountant, fuel_station_employee)
        user_permissions: قائمة الصلاحيات المخصصة للمستخدم
        required_permission: الصلاحية المطلوبة
    
    Returns:
        bool: True إذا كان المستخدم يمتلك الصلاحية
    """
    # المدير له صلاحيات كاملة
    if user_role == "admin":
        return True
    
    # التحقق من الصلاحيات المخصصة للمستخدم
    if required_permission in user_permissions:
        return True
    
    return False


def get_default_permissions(role: str) -> list:
    """
    الحصول على الصلاحيات الافتراضية لدور معين
    Get default permissions for a role
    
    Args:
        role: الدور (admin, accountant, fuel_station_employee)
    
    Returns:
        list: قائمة الصلاحيات الافتراضية
    """
    permissions = DEFAULT_ROLE_PERMISSIONS.get(role, [])
    
    if permissions == "all":
        # المدير له جميع الصلاحيات
        return list(ALL_PERMISSIONS.keys())
    
    return permissions
