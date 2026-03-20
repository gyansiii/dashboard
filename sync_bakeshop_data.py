import json
import math
import random
import re
import subprocess
import zipfile
from copy import deepcopy
from datetime import date, datetime, timedelta
from pathlib import Path
from xml.sax.saxutils import escape


ROOT = Path(__file__).resolve().parent
SEED_PATH = ROOT / "seed-data.js"
XLSX_PATH = ROOT / "final.xlsx"
SUPPORTED_YEARS = ["2023", "2024", "2025"]

DISCOUNT_RULES = {
    "Senior": 0.20,
    "PWD": 0.20,
    "Student": 0.10,
    "Regular": 0.0,
}

MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
]

WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

FIRST_NAMES = [
    "Aira",
    "Andrea",
    "Bianca",
    "Camille",
    "Denise",
    "Ella",
    "Faith",
    "Janelle",
    "Katrina",
    "Kyla",
    "Lara",
    "Mika",
    "Nikki",
    "Paolo",
    "Rafael",
    "Shane",
    "Trisha",
    "Vince",
]

LAST_NAMES = [
    "Alonzo",
    "Bautista",
    "Calma",
    "Castillo",
    "Chavez",
    "Cruz",
    "De Leon",
    "Dela Cruz",
    "Fernandez",
    "Flores",
    "Garcia",
    "Gonzales",
    "Lim",
    "Navarro",
    "Ocampo",
    "Pineda",
    "Ramos",
    "Reyes",
    "Santos",
    "Soriano",
    "Sy",
    "Tan",
    "Torres",
    "Velasco",
]

BRANCH_EMPLOYEES = {
    "Bacolor (Main)": ["Mika Reyes", "Andrea Gomez"],
    "Angeles": ["Janelle Santos", "Camille Torres"],
    "Lubao": ["Paolo Cruz", "Rafael Lim"],
}

PAYMENTS = ["Cash", "GCash", "Transfer"]
STATUSES = ["Completed", "Completed", "Completed", "Completed", "Completed", "Refunded", "Cancelled"]
PROMO_DATES = [
    f"{year}-{month:02d}-{day:02d}"
    for year in (2023, 2024, 2025)
    for month, day in ((9, 2), (9, 16), (10, 7), (10, 21), (11, 4), (11, 18), (12, 2), (12, 16))
]
SALES_CHANNELS = ["Physical Store", "Online Store"]


def load_seed_data():
    script = (
        "const fs = require('fs');"
        "const vm = require('vm');"
        "const source = fs.readFileSync(process.argv[1], 'utf8');"
        "const context = { window: {} };"
        "vm.createContext(context);"
        "vm.runInContext(source + '\\nthis.__seed = DEFAULT_DASHBOARD_DATA;', context);"
        "process.stdout.write(JSON.stringify(context.__seed));"
    )
    result = subprocess.run(
        ["node", "-e", script, str(SEED_PATH)],
        capture_output=True,
        check=True,
        text=True,
    )
    return json.loads(result.stdout)


def normalize_customer_type(value):
    value = str(value or "").strip()
    return value if value in DISCOUNT_RULES else "Regular"


def assign_customer_type(tx):
    transaction_number = int(re.search(r"(\d+)", tx["transactionId"]).group(1))
    month = int(str(tx["date"])[5:7])
    branch_offset = list(BRANCH_EMPLOYEES).index(tx["branch"])
    score = (transaction_number + month + branch_offset * 2) % 10
    if score in (0, 1):
        return "Student"
    if score == 2:
        return "Senior"
    if score == 3:
        return "PWD"
    return "Regular"


def assign_sales_channel(tx):
    transaction_number = int(re.search(r"(\d+)", tx["transactionId"]).group(1))
    month = int(str(tx["date"])[5:7])
    branch_offset = list(BRANCH_EMPLOYEES).index(tx["branch"])
    score = (transaction_number + month + branch_offset) % 7
    return "Online Store" if score in (0, 1, 2) else "Physical Store"


def assign_payment_method(channel, seed_value):
    if channel == "Online Store":
        return "GCash" if seed_value % 2 == 0 else "Transfer"
    return "Cash" if seed_value % 3 else "GCash"


def calculate_totals(tx):
    quantity = float(tx["quantity"])
    unit_price = float(tx["unitPrice"])
    unit_cost = float(tx["unitCost"])
    customer_type = normalize_customer_type(tx.get("customerType"))
    discount_rate = DISCOUNT_RULES[customer_type]
    subtotal = quantity * unit_price
    completed = str(tx.get("status", "")).strip().lower() == "completed"
    discount_amount = subtotal * discount_rate if completed else 0.0
    sales_revenue = subtotal - discount_amount if completed else 0.0
    cost = quantity * unit_cost if completed else 0.0
    gross_profit = sales_revenue - cost
    profit_margin = gross_profit / sales_revenue if sales_revenue else 0.0

    tx["customerType"] = customer_type
    tx["discountRate"] = round(discount_rate, 4)
    tx["discountAmount"] = round(discount_amount, 2)
    tx["salesRevenue"] = round(sales_revenue, 2)
    tx["cost"] = round(cost, 2)
    tx["grossProfit"] = round(gross_profit, 2)
    tx["profitMargin"] = profit_margin
    return tx


def build_product_catalog(rows):
    catalog = {}
    for row in rows:
        if row["product"] in catalog:
            continue
        catalog[row["product"]] = {
            "category": row["category"],
            "unitPrice": float(row["unitPrice"]),
            "unitCost": float(row["unitCost"]),
        }
    return catalog


def next_transaction_number(rows):
    return max(int(re.search(r"(\d+)", row["transactionId"]).group(1)) for row in rows) + 1


def build_name(index):
    first = FIRST_NAMES[index % len(FIRST_NAMES)]
    last = LAST_NAMES[(index * 3) % len(LAST_NAMES)]
    return f"{first} {last}"


def generate_extra_rows(rows):
    catalog = build_product_catalog(rows)
    products = list(catalog.keys())
    branches = list(BRANCH_EMPLOYEES.keys())
    next_number = next_transaction_number(rows)
    extras = []

    for day_index, tx_date in enumerate(PROMO_DATES):
        for slot in range(8):
            branch = branches[(day_index + slot) % len(branches)]
            product = products[(day_index * 2 + slot * 3) % len(products)]
            defaults = catalog[product]
            quantity = 1 + ((day_index + slot) % 4)
            status = STATUSES[(day_index + slot * 2) % len(STATUSES)]
            employee = BRANCH_EMPLOYEES[branch][(day_index + slot) % len(BRANCH_EMPLOYEES[branch])]
            tx = {
                "date": tx_date,
                "transactionId": f"MB{next_number:06d}",
                "product": product,
                "category": defaults["category"],
                "quantity": quantity,
                "unitPrice": defaults["unitPrice"],
                "unitCost": defaults["unitCost"],
                "branch": branch,
                "employee": employee,
                "customerName": build_name(day_index * 10 + slot + next_number),
                "status": status,
            }
            tx["customerType"] = assign_customer_type(tx)
            tx["salesChannel"] = assign_sales_channel(tx)
            tx["paymentMethod"] = assign_payment_method(tx["salesChannel"], day_index + slot)
            calculate_totals(tx)
            extras.append(tx)
            next_number += 1

    return extras


def enrich_transactions(rows):
    enriched = []
    for row in rows:
        tx = deepcopy(row)
        tx["customerType"] = assign_customer_type(tx)
        tx["salesChannel"] = "Online Store" if str(tx.get("salesChannel")) in ("Online", "Online Store") else "Physical Store"
        if not tx.get("salesChannel"):
            tx["salesChannel"] = assign_sales_channel(tx)
        if tx["salesChannel"] == "Online Store" and tx.get("paymentMethod") == "Cash":
            tx["paymentMethod"] = "GCash"
        calculate_totals(tx)
        enriched.append(tx)
    enriched.extend(generate_extra_rows(enriched))
    enriched.sort(key=lambda item: (item["date"], item["transactionId"]))
    return enriched


def excel_serial(date_string):
    current = datetime.strptime(date_string, "%Y-%m-%d").date()
    epoch = date(1899, 12, 30)
    return (current - epoch).days


def col_name(index):
    letters = []
    while index > 0:
        index, rem = divmod(index - 1, 26)
        letters.append(chr(65 + rem))
    return "".join(reversed(letters))


def inline_cell(ref, value, style=None):
    style_attr = f' s="{style}"' if style is not None else ""
    text = escape(str(value))
    return f'<c r="{ref}"{style_attr} t="inlineStr"><is><t>{text}</t></is></c>'


def number_cell(ref, value, style=None):
    style_attr = f' s="{style}"' if style is not None else ""
    if isinstance(value, float) and math.isclose(value, round(value), abs_tol=1e-9):
        value = int(round(value))
    return f'<c r="{ref}"{style_attr}><v>{value}</v></c>'


def raw_sheet_xml(rows):
    headers = [
        "Date",
        "Transaction_ID",
        "Product",
        "Category",
        "Quantity",
        "Unit Price",
        "Unit Cost",
        "Customer Type",
        "Sales Channel",
        "Discount %",
        "Discount Amount",
        "Sales Revenue",
        "Cost",
        "Gross Profit",
        "Profit Margin",
        "Branch/Location",
        "Employee/Cashier",
        "Customer Name",
        "Payment Method",
        "Status",
        "Month",
        "WeekDay",
        "Year",
    ]
    widths = [
        11, 16, 32, 14, 11, 12.5, 12, 14, 16, 12, 15, 16, 12, 14, 14, 18, 21, 22, 14, 12, 12, 10, 10
    ]
    cols = "".join(
        f'<col min="{idx}" max="{idx}" width="{width}" customWidth="1"/>'
        for idx, width in enumerate(widths, start=1)
    )

    rows_xml = []
    header_cells = []
    for idx, header in enumerate(headers, start=1):
        header_style = 11 if idx >= 20 else 9
        header_cells.append(inline_cell(f"{col_name(idx)}1", header, header_style))
    rows_xml.append(f'<row r="1" ht="30" customHeight="1">{"".join(header_cells)}</row>')

    for row_number, tx in enumerate(rows, start=2):
        current_date = datetime.strptime(tx["date"], "%Y-%m-%d").date()
        values = [
            ("date", excel_serial(tx["date"]), 2),
            ("text", tx["transactionId"], None),
            ("text", tx["product"], None),
            ("text", tx["category"], None),
            ("number", int(tx["quantity"]), 3),
            ("number", tx["unitPrice"], 4),
            ("number", tx["unitCost"], 4),
            ("text", tx["customerType"], None),
            ("text", tx["salesChannel"], None),
            ("number", tx["discountRate"], 5),
            ("number", tx["discountAmount"], 4),
            ("number", tx["salesRevenue"], 4),
            ("number", tx["cost"], 4),
            ("number", tx["grossProfit"], 4),
            ("number", tx["profitMargin"], 5),
            ("text", tx["branch"], None),
            ("text", tx["employee"], None),
            ("text", tx["customerName"], None),
            ("text", tx["paymentMethod"], None),
            ("text", tx["status"], None),
            ("text", MONTH_NAMES[current_date.month - 1], None),
            ("text", WEEKDAY_NAMES[current_date.weekday()], None),
            ("text", str(current_date.year), None),
        ]

        cells = []
        for idx, (kind, value, style) in enumerate(values, start=1):
            ref = f"{col_name(idx)}{row_number}"
            if kind == "text":
                cells.append(inline_cell(ref, value, style))
            else:
                cells.append(number_cell(ref, value, style))
        rows_xml.append(f'<row r="{row_number}">{"".join(cells)}</row>')

    last_row = len(rows) + 1
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        f'<dimension ref="A1:W{last_row}"/>'
        '<sheetViews><sheetView workbookViewId="0"/></sheetViews>'
        '<sheetFormatPr defaultRowHeight="15"/>'
        f"<cols>{cols}</cols>"
        f"<sheetData>{''.join(rows_xml)}</sheetData>"
        '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>'
        '<tableParts count="1"><tablePart r:id="rId1"/></tableParts>'
        "</worksheet>"
    )


def simple_sheet_xml(rows, widths=None):
    widths = widths or [22] * max(len(rows[0]), 1)
    cols = "".join(
        f'<col min="{idx}" max="{idx}" width="{width}" customWidth="1"/>'
        for idx, width in enumerate(widths, start=1)
    )
    sheet_rows = []
    for row_number, row in enumerate(rows, start=1):
        cells = []
        for idx, value in enumerate(row, start=1):
            style = 9 if row_number == 1 else None
            ref = f"{col_name(idx)}{row_number}"
            if isinstance(value, (int, float)) and row_number != 1:
                cells.append(number_cell(ref, value))
            else:
                cells.append(inline_cell(ref, value, style))
        sheet_rows.append(f'<row r="{row_number}">{"".join(cells)}</row>')
    last_col = col_name(len(rows[0]))
    last_row = len(rows)
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        f'<dimension ref="A1:{last_col}{last_row}"/>'
        '<sheetViews><sheetView workbookViewId="0"/></sheetViews>'
        '<sheetFormatPr defaultRowHeight="15"/>'
        f"<cols>{cols}</cols>"
        f"<sheetData>{''.join(sheet_rows)}</sheetData>"
        '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>'
        "</worksheet>"
    )


def table_xml(row_count):
    columns = [
        "Date",
        "Transaction_ID",
        "Product",
        "Category",
        "Quantity",
        "Unit Price",
        "Unit Cost",
        "Customer Type",
        "Sales Channel",
        "Discount %",
        "Discount Amount",
        "Sales Revenue",
        "Cost",
        "Gross Profit",
        "Profit Margin",
        "Branch/Location",
        "Employee/Cashier",
        "Customer Name",
        "Payment Method",
        "Status",
        "Month",
        "WeekDay",
        "Year",
    ]
    table_columns = "".join(
        f'<tableColumn id="{idx}" name="{escape(name)}"/>'
        for idx, name in enumerate(columns, start=1)
    )
    ref = f"A1:W{row_count + 1}"
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'id="1" name="SalesTable" displayName="SalesTable" '
        f'ref="{ref}" totalsRowShown="0">'
        f'<autoFilter ref="{ref}"/>'
        f'<tableColumns count="{len(columns)}">{table_columns}</tableColumns>'
        '<tableStyleInfo name="TableStyleMedium9" showFirstColumn="0" showLastColumn="0" '
        'showRowStripes="1" showColumnStripes="0"/>'
        "</table>"
    )


def lookup_rows(rows):
    catalog = build_product_catalog(rows)
    sheet_rows = [["Product", "Category", "Unit_Price (PHP)", "Unit_Cost (PHP)", "Notes"]]
    for product in sorted(catalog):
        entry = catalog[product]
        note = "Best seller" if "CAKE" in product else ""
        sheet_rows.append([product, entry["category"], entry["unitPrice"], entry["unitCost"], note])
    sheet_rows.append(["", "", "", "", ""])
    sheet_rows.append(["Customer Type", "Discount %", "", "", ""])
    for label, rate in DISCOUNT_RULES.items():
        sheet_rows.append([label, rate, "", "", "Applied on completed orders only"])
    sheet_rows.append(["", "", "", "", ""])
    sheet_rows.append(["Sales Channel", "Definition", "", "", ""])
    for label in SALES_CHANNELS:
        meaning = "Orders placed online for pickup or delivery" if label == "Online Store" else "Walk-in purchases at the branch"
        sheet_rows.append([label, meaning, "", "", ""])
    return sheet_rows


def dictionary_rows():
    return [
        ["Column", "Type", "Business Meaning", "Example", "Notes / Valid Values"],
        ["Date", "Date", "Date of the transaction", "2025-01-15", "Format as YYYY-MM-DD across 2023-2025"],
        ["Transaction_ID", "Text", "Unique transaction identifier", "MB000123", "No duplicates"],
        ["Product", "Text", "Product/service sold", "SPANISH BREAD (16 PCS)", "From Lookups list"],
        ["Category", "Text", "Product category", "BREAD", "BREAD, PASTRY, CAKES, COFFEE, NON COFFEE"],
        ["Quantity", "Number", "Units sold in the transaction", "2", "Whole numbers only"],
        ["Unit Price", "Currency", "Selling price per unit", "130", "PHP"],
        ["Unit Cost", "Currency", "Cost per unit", "82", "PHP"],
        ["Customer Type", "Text", "Discount eligibility segment", "Student", "Regular, Student, Senior, PWD"],
        ["Sales Channel", "Text", "How the customer placed the order", "Online Store", "Online Store, Physical Store"],
        ["Discount %", "Percent", "Applied customer discount rate", "0.10", "Auto-derived from Customer Type"],
        ["Discount Amount", "Currency", "Peso value of the discount", "26", "Only for Completed orders"],
        ["Sales Revenue", "Currency", "Net sales after discount", "234", "Zero for cancelled/refunded orders"],
        ["Cost", "Currency", "Total direct cost", "164", "Quantity x Unit Cost for completed orders"],
        ["Gross Profit", "Currency", "Revenue minus cost", "70", "Net after discount"],
        ["Profit Margin", "Percent", "Gross Profit / Sales Revenue", "0.2991", "Zero when Sales Revenue is 0"],
        ["Branch/Location", "Text", "Store branch", "Bacolor (Main)", "Angeles, Bacolor (Main), Lubao"],
        ["Employee/Cashier", "Text", "Assigned cashier", "Mika Reyes", "Branch staffing field"],
        ["Customer Name", "Text", "Customer display name", "Jorge De Leon", "For reporting/demo use"],
        ["Payment Method", "Text", "Customer payment mode", "GCash", "Cash, GCash, Transfer"],
        ["Status", "Text", "Transaction state", "Completed", "Completed, Refunded, Cancelled"],
        ["Month", "Text", "Month extracted from Date", "January", "Derived helper column"],
        ["WeekDay", "Text", "Weekday extracted from Date", "Mon", "Derived helper column"],
        ["Year", "Text", "Year extracted from Date", "2025", "Derived helper column for 2023, 2024, or 2025"],
    ]


def notes_rows(rows):
    completed = sum(1 for row in rows if row["status"] == "Completed")
    discounted = sum(1 for row in rows if row["discountAmount"] > 0)
    online_orders = sum(1 for row in rows if row.get("salesChannel") == "Online Store")
    physical_orders = sum(1 for row in rows if row.get("salesChannel") == "Physical Store")
    return [
        ["Marie's Bakeshop - Dataset Notes"],
        ["Workbook synced with the web dashboard seed data."],
        [f"Transaction count: {len(rows)}"],
        [f"Completed orders: {completed}"],
        [f"Discounted orders: {discounted}"],
        [f"Online orders: {online_orders}"],
        [f"Physical store orders: {physical_orders}"],
        [""],
        ["Customer discount rules used in this workbook:"],
        ["Senior = 20%"],
        ["PWD = 20%"],
        ["Student = 10%"],
        ["Regular = 0%"],
        [""],
        ["Cancelled and refunded transactions keep quantity history but contribute 0 revenue, cost, and profit."],
    ]


def rewrite_workbook(rows):
    with zipfile.ZipFile(XLSX_PATH, "r") as source:
        contents = {name: source.read(name) for name in source.namelist()}

    contents["xl/worksheets/sheet1.xml"] = simple_sheet_xml(
        lookup_rows(rows),
        widths=[34, 18, 15, 15, 28],
    ).encode("utf-8")
    contents["xl/worksheets/sheet2.xml"] = simple_sheet_xml(
        dictionary_rows(),
        widths=[20, 14, 34, 18, 34],
    ).encode("utf-8")
    contents["xl/worksheets/sheet3.xml"] = simple_sheet_xml(
        notes_rows(rows),
        widths=[72],
    ).encode("utf-8")
    contents["xl/worksheets/sheet4.xml"] = raw_sheet_xml(rows).encode("utf-8")
    contents["xl/tables/table1.xml"] = table_xml(len(rows)).encode("utf-8")

    temp_path = XLSX_PATH.with_suffix(".tmp.xlsx")
    with zipfile.ZipFile(temp_path, "w", compression=zipfile.ZIP_DEFLATED) as target:
        for name, data in contents.items():
            target.writestr(name, data)
    temp_path.replace(XLSX_PATH)


def main():
    payload = load_seed_data()
    rows = enrich_transactions(payload["transactions"])
    rewrite_workbook(rows)
    print(f"Synced {len(rows)} transactions from seed-data.js into final.xlsx")


if __name__ == "__main__":
    random.seed(42)
    main()
