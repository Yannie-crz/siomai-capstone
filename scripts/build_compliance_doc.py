import os
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

sys.stdout.reconfigure(encoding='utf-8')

TEMPLATE_PATH = r'c:\Prompt-Proto\Siomai_Files\OAS Format.docx'
OUTPUT_PATH = r'c:\Prompt-Proto\Siomai_Files\BCD_Siomai_SYSTEM_REVISIONS_COMPLIANCE.docx'
SCREENSHOT_DIR = r'c:\Prompt-Proto\PROMAN_TEST_DELIVERABLES\ALL_86_SCREENSHOTS_FLAT'

# Verify template exists
if not os.path.exists(TEMPLATE_PATH):
    raise FileNotFoundError(f"Template not found at {TEMPLATE_PATH}")

doc = docx.Document(TEMPLATE_PATH)

# Helper to set table borders
def apply_table_borders(table):
    tblPr = table._tbl.tblPr
    # Remove existing borders if any
    for child in list(tblPr):
        if child.tag.endswith('tblBorders'):
            tblPr.remove(child)
    
    borders_xml = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>\n'
        f'  <w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/>\n'
        f'  <w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/>\n'
        f'  <w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/>\n'
        f'  <w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>\n'
        f'  <w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/>\n'
        f'  <w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>\n'
        f'</w:tblBorders>'
    )
    tblPr.append(borders_xml)

    # Cell margins (padding)
    tblCellMar = parse_xml(
        f'<w:tblCellMar {nsdecls("w")}>\n'
        f'  <w:top w:w="120" w:type="dxa"/>\n'
        f'  <w:left w:w="140" w:type="dxa"/>\n'
        f'  <w:bottom w:w="120" w:type="dxa"/>\n'
        f'  <w:right w:w="140" w:type="dxa"/>\n'
        f'</w:tblCellMar>'
    )
    tblPr.append(tblCellMar)

# Helper to prevent row splitting across pages
def prevent_row_split(row):
    trPr = row._tr.get_or_add_trPr()
    cantSplit = parse_xml(f'<w:cantSplit {nsdecls("w")}/>')
    trPr.append(cantSplit)

# Format paragraph
def format_run(run, font_name="Arial", size_pt=10, bold=False, italic=False, color_rgb=(0, 0, 0)):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor(*color_rgb)

# 15 Items Data
items_data = [
    {
        "no": 1,
        "recommendation": "Add the manufacturing date and expiration/best before date in inventory.",
        "compliance": "Added dedicated Manufacturing Date and Expiration / Best Before Date fields in the Inventory management module with calendar date-pickers and automated shelf-life tracking for perishable siomai batches.",
        "status": "Complied",
        "evidence_title": "Evidence 1: Manufacturing Date and Expiration / Best Before Date in Inventory",
        "screenshot": "TC-0048_stock_health_badges.png",
        "caption": "Figure B.1: Inventory management interface showcasing dedicated Manufacturing Date and Shelf Expiry date tracking columns with real-time freshness monitoring."
    },
    {
        "no": 2,
        "recommendation": "Inventory is only for siomai, add-ons, and other products.",
        "compliance": "Categorized commissary inventory into distinct product groups: Siomai, Add-ons, and Drinks / Other Products, ensuring clear administrative segregation and catalog classification.",
        "status": "Complied",
        "evidence_title": "Evidence 2: Structured Product Classification (Siomai, Add-ons, Drinks)",
        "screenshot": "TC-0042_add_new_product.png",
        "caption": "Figure B.2: Product catalog creation interface demonstrating strict category segregation across Siomai variants, Add-ons (e.g., sauces/chili), and Drinks."
    },
    {
        "no": 3,
        "recommendation": "Add a tracking feature to monitor the date when siomai or other products are released.",
        "compliance": "Added a Date Released tracking column and timestamp metadata to record when batches are released from the commissary warehouse to carts.",
        "status": "Complied",
        "evidence_title": "Evidence 3: Inventory Release Timestamp and Batch Dispatch Tracking",
        "screenshot": "TC-0052_inventory_search_filter.png",
        "caption": "Figure B.3: Inventory ledger displaying comprehensive release dates and batch tracking across active commissary food stocks."
    },
    {
        "no": 4,
        "recommendation": "Remove the delete button (It should be deactivated or activated).",
        "compliance": "Replaced the permanent Delete button with an Activate / Deactivate toggle button to preserve historical audit trails and prevent orphaned sales records while hiding inactive products from vendors.",
        "status": "Complied",
        "evidence_title": "Evidence 4: Soft-Delete Catalog Control with Activate / Deactivate Toggle",
        "screenshot": "TC-0051_retain_inactive_products.png",
        "caption": "Figure B.4: Inventory action controls displaying soft-state deactivation toggle, ensuring historical transaction integrity without physical deletion."
    },
    {
        "no": 5,
        "recommendation": "Makita kung ano nga product ang lapit nalang ma expire (Identify which products are nearing expiration).",
        "compliance": "Implemented dynamic visual Shelf Expiry Badges (color-coded in red/amber/green) and an \"Expiring Soon\" filter card that flags products with ≤ 7 days before expiration.",
        "status": "Complied",
        "evidence_title": "Evidence 5: Color-Coded Shelf-Life Expiration Badges and Nearing-Expiry Filter",
        "screenshot": "TC-0048_stock_health_badges.png",
        "caption": "Figure B.5: Inventory dashboard highlighting perishable siomai batches nearing expiration with automated amber/red warning badges."
    },
    {
        "no": 6,
        "recommendation": "Add sales tracking for individual carts.",
        "compliance": "Added dedicated Cart-Specific Sales Tracking with a dropdown filter (All Carts, Cart 1, Cart 2, etc.) and cart identification tags on all transaction records.",
        "status": "Complied",
        "evidence_title": "Evidence 6: Cart-Specific Sales Transaction Log and Roster Filtering",
        "screenshot": "TC-0024_sales_search_log.png",
        "caption": "Figure B.6: Real-time sales transaction register featuring cart-specific filters and unique cart identification badges per transaction."
    },
    {
        "no": 7,
        "recommendation": "Lain ang sales of siomai (Separate siomai sales from add-ons/drinks).",
        "compliance": "Isolated siomai product sales from condiments, add-ons, and beverage sales in reports and restricted the 3-for-₱20 bundling algorithm strictly to siomai items.",
        "status": "Complied",
        "evidence_title": "Evidence 7: Category-Isolated Sales Accounting and Siomai-Only Promo Bundling",
        "screenshot": "TC-0026_bundle_promo_calculation.png",
        "caption": "Figure B.7: Point-of-Sale order calculation applying 3-for-₱20 promo bundling exclusively to siomai items while isolating separate add-on revenues."
    },
    {
        "no": 8,
        "recommendation": "May sold per pack and may sold per pieces (Support sold per pack and sold per piece).",
        "compliance": "Added unit selection options in cart dispatch and POS allowing products to be issued and sold either as Bulk Packs (pack) or Individual Pieces (pcs).",
        "status": "Complied",
        "evidence_title": "Evidence 8: Multi-Unit Dispatch and Sales Management (Packs vs. Pieces)",
        "screenshot": "TC-0020_dynamic_dispatch_items.png",
        "caption": "Figure B.8: Cart dispatch loading interface supporting flexible unit allocation for bulk packs and individual piece dispensing."
    },
    {
        "no": 9,
        "recommendation": "Separate the condiments and toothpicks from the siomai/product items.",
        "compliance": "Created a distinct Supplies / Consumables / Packaging classification in dispatch to separate non-food consumables (sauce cups, toothpicks, chili oil) from edible inventory.",
        "status": "Complied",
        "evidence_title": "Evidence 9: Dedicated Consumables and Non-Food Supplies Classification",
        "screenshot": "TC-0082_consumables_supplies_report.png",
        "caption": "Figure B.9: Non-food consumables and packaging supplies audit report, isolated completely from primary food item inventory."
    },
    {
        "no": 10,
        "recommendation": "Display the timestamp of cart dispatch and indicate the number of items dispatched.",
        "compliance": "Added dispatch departure timestamps (Dispatch Time & Date) along with total dispatched item quantities on the dispatch roster cards and records.",
        "status": "Complied",
        "evidence_title": "Evidence 10: Dispatch Departure Timestamps and Initial Quantity Allocation",
        "screenshot": "TC-0017_cart_dispatch_initial_stock.png",
        "caption": "Figure B.10: Active cart dispatch manifest showing exact departure time, date stamp, and itemized load-out quantities."
    },
    {
        "no": 11,
        "recommendation": "Add a tracking feature to monitor how many times siomai has been dispatched.",
        "compliance": "Implemented dispatch frequency tracking displaying cumulative dispatch counts and load-out totals per siomai variant over selected date ranges.",
        "status": "Complied",
        "evidence_title": "Evidence 11: Cumulative Dispatch Frequency and Load-Out Metrics",
        "screenshot": "TC-0021_vendor_shift_start_stock.png",
        "caption": "Figure B.11: Dispatch tracking summary monitoring vendor shift allocations and cumulative frequency of siomai product dispatches."
    },
    {
        "no": 12,
        "recommendation": "Add a dispatch history and display the remaining number of siomai.",
        "compliance": "Added a Dispatch History tab displaying completed runs, load-out quantities, quantities sold, and Quantity Returned / Remaining after shift closing.",
        "status": "Complied",
        "evidence_title": "Evidence 12: Historical Dispatch Archive and End-of-Shift Remaining Stock Audit",
        "screenshot": "TC-0035_shift_physical_return.png",
        "caption": "Figure B.12: Shift closing modal capturing vendor physical return count and calculating remaining unsold inventory."
    },
    {
        "no": 13,
        "recommendation": "Makita kung sa ano nga cart ang na distributan sang per pack of siomai (Identify which carts received per-pack siomai).",
        "compliance": "Included specific cart identifiers (Cart Name and assigned vendor) next to unit indicators (pack vs pcs) on the active dispatch distribution view.",
        "status": "Complied",
        "evidence_title": "Evidence 13: Cart Fleet Unit Identification and Per-Pack Allocation Mapping",
        "screenshot": "TC-0053_cart_unit_management.png",
        "caption": "Figure B.13: Cart fleet management roster detailing active cart identifiers, vendor assignments, and per-pack distribution status."
    },
    {
        "no": 14,
        "recommendation": "Ask if may mabilin ano ila process (Reconciliation / handling of unsold inventory return process).",
        "compliance": "Implemented an automated End-of-Shift Return & Inventory Reconciliation Workflow where unsold items are counted, audited, and returned back to central commissary stock.",
        "status": "Complied",
        "evidence_title": "Evidence 14: Automated End-of-Shift Inventory Reconciliation and Stock Restitution",
        "screenshot": "TC-0038_shift_approval_unsold_stock.png",
        "caption": "Figure B.14: Admin shift approval interface verifying physical unsold returns and automatically restituting inventory back to commissary stock."
    },
    {
        "no": 15,
        "recommendation": "There is 3 possible outcomes (Maintain, Increase by 10%, or Decrease) based on the previous data.",
        "compliance": "Integrated a dynamic 7-day demand forecasting engine that recommends one of 3 distinct actions: \"Increase by 10%\", \"Maintain\", or \"Decrease\" based on historical sales velocity.",
        "status": "Complied",
        "evidence_title": "Evidence 15: Three-Outcome Demand Forecasting Engine (Maintain, Increase 10%, Decrease)",
        "screenshot": "TC-0073_sales_forecasting_engine.png",
        "caption": "Figure B.15: Sales Demand Forecasting dashboard computing rolling 7-day velocity and generating automated kitchen restock recommendations."
    }
]

# Set Section Title in initial paragraph
p_title = doc.paragraphs[0]
p_title.text = "B. System Revisions"
p_title.alignment = WD_ALIGN_PARAGRAPH.LEFT
p_title.paragraph_format.space_before = Pt(0)
p_title.paragraph_format.space_after = Pt(12)
p_title.paragraph_format.line_spacing = 1.15
format_run(p_title.runs[0], font_name="Arial", size_pt=14, bold=True, color_rgb=(0, 0, 0))

# Create Compliance Table: 16 rows x 4 columns
table = doc.add_table(rows=16, cols=4)
table.alignment = WD_TABLE_ALIGNMENT.CENTER
apply_table_borders(table)

# Column Widths (Total: 6.5 in)
col_widths = [Inches(0.5), Inches(2.2), Inches(3.1), Inches(0.7)]

headers = ["No.", "Recommendation from the Panel", "Compliance / Action Taken", "Status"]

# Format Header Row
hdr_row = table.rows[0]
prevent_row_split(hdr_row)
for i, name in enumerate(headers):
    cell = hdr_row.cells[i]
    cell.width = col_widths[i]
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    p = cell.paragraphs[0]
    p.text = name
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER if (i == 0 or i == 3) else WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.0
    format_run(p.runs[0], font_name="Arial", size_pt=10.5, bold=True, color_rgb=(0, 0, 0))

# Populate Data Rows
for row_idx, item in enumerate(items_data, start=1):
    row = table.rows[row_idx]
    prevent_row_split(row)
    
    # Col 0: No.
    cell_no = row.cells[0]
    cell_no.width = col_widths[0]
    cell_no.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    p_no = cell_no.paragraphs[0]
    p_no.text = str(item["no"])
    p_no.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_no.paragraph_format.space_before = Pt(3)
    p_no.paragraph_format.space_after = Pt(3)
    format_run(p_no.runs[0], font_name="Arial", size_pt=10, bold=True, color_rgb=(0, 0, 0))
    
    # Col 1: Recommendation
    cell_rec = row.cells[1]
    cell_rec.width = col_widths[1]
    cell_rec.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    p_rec = cell_rec.paragraphs[0]
    p_rec.text = item["recommendation"]
    p_rec.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_rec.paragraph_format.space_before = Pt(3)
    p_rec.paragraph_format.space_after = Pt(3)
    p_rec.paragraph_format.line_spacing = 1.15
    format_run(p_rec.runs[0], font_name="Arial", size_pt=10, bold=False, color_rgb=(0, 0, 0))
    
    # Col 2: Compliance / Action Taken
    cell_act = row.cells[2]
    cell_act.width = col_widths[2]
    cell_act.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    p_act = cell_act.paragraphs[0]
    p_act.text = item["compliance"]
    p_act.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_act.paragraph_format.space_before = Pt(3)
    p_act.paragraph_format.space_after = Pt(3)
    p_act.paragraph_format.line_spacing = 1.15
    format_run(p_act.runs[0], font_name="Arial", size_pt=10, bold=False, color_rgb=(0, 0, 0))
    
    # Col 3: Status
    cell_st = row.cells[3]
    cell_st.width = col_widths[3]
    cell_st.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    p_st = cell_st.paragraphs[0]
    p_st.text = item["status"]
    p_st.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_st.paragraph_format.space_before = Pt(3)
    p_st.paragraph_format.space_after = Pt(3)
    format_run(p_st.runs[0], font_name="Arial", size_pt=10, bold=True, color_rgb=(15, 118, 54)) # Forest green for Complied

# Page break before Evidence sections
doc.add_page_break()

# Evidence section header
p_ev_head = doc.add_paragraph()
p_ev_head.text = "Evidence of System Revisions and Compliance Implementations"
p_ev_head.alignment = WD_ALIGN_PARAGRAPH.LEFT
p_ev_head.paragraph_format.space_before = Pt(0)
p_ev_head.paragraph_format.space_after = Pt(12)
format_run(p_ev_head.runs[0], font_name="Arial", size_pt=12, bold=True, color_rgb=(0, 0, 0))

# Insert 15 Evidence Sections
for idx, item in enumerate(items_data):
    # Evidence Heading
    p_h = doc.add_paragraph()
    p_h.text = item["evidence_title"]
    p_h.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_h.paragraph_format.space_before = Pt(10)
    p_h.paragraph_format.space_after = Pt(4)
    p_h.paragraph_format.keep_with_next = True
    format_run(p_h.runs[0], font_name="Arial", size_pt=11, bold=True, color_rgb=(0, 0, 0))
    
    # Screenshot Image
    img_path = os.path.join(SCREENSHOT_DIR, item["screenshot"])
    if not os.path.exists(img_path):
        print(f"Warning: Screenshot {img_path} not found!")
    else:
        p_img = doc.add_paragraph()
        p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_img.paragraph_format.space_before = Pt(2)
        p_img.paragraph_format.space_after = Pt(4)
        p_img.paragraph_format.keep_with_next = True
        run_img = p_img.add_run()
        run_img.add_picture(img_path, width=Inches(5.5))
    
    # Caption
    p_cap = doc.add_paragraph()
    p_cap.text = item["caption"]
    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cap.paragraph_format.space_before = Pt(2)
    p_cap.paragraph_format.space_after = Pt(14)
    format_run(p_cap.runs[0], font_name="Arial", size_pt=9.5, italic=True, color_rgb=(60, 60, 60))
    
    # Add page break after every 2 evidences (except the last one)
    if (idx + 1) % 2 == 0 and (idx + 1) < len(items_data):
        doc.add_page_break()

# Save final document
doc.save(OUTPUT_PATH)
print(f"SUCCESS: Generated document at {OUTPUT_PATH}")
