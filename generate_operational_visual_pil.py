#!/usr/bin/env python3
"""
Generate operational framework visual as PNG/JPEG using PIL
"""

from PIL import Image, ImageDraw, ImageFont, ImageChops
import textwrap

def create_operational_visual():
    """Create operational framework visual image"""

    # Image dimensions
    width = 1600
    height = 2400

    # Create image
    img = Image.new('RGB', (width, height), color='white')
    draw = ImageDraw.Draw(img)

    # Try to use default fonts, fallback to basic font
    try:
        title_font = ImageFont.truetype("arial.ttf", 36)
        subtitle_font = ImageFont.truetype("arial.ttf", 28)
        heading_font = ImageFont.truetype("arial.ttf", 20)
        body_font = ImageFont.truetype("arial.ttf", 14)
        small_font = ImageFont.truetype("arial.ttf", 12)
    except:
        # Fallback to default font
        title_font = ImageFont.load_default()
        subtitle_font = ImageFont.load_default()
        heading_font = ImageFont.load_default()
        body_font = ImageFont.load_default()
        small_font = ImageFont.load_default()

    # Define colors
    color_dark = (44, 62, 80)
    color_admin = (232, 244, 248)
    color_vendor = (255, 232, 232)
    color_process = (212, 230, 241)
    color_time = (232, 218, 239)
    color_success = (213, 244, 230)
    color_border = (52, 73, 94)
    color_text = (0, 0, 0)

    y = 40

    # Title
    title = "SIOMIACA Operational Framework"
    draw.text((width//2 - 200, y), title, fill=color_dark, font=heading_font)
    y += 50

    subtitle = "Daily Workflows & Process Timeline"
    draw.text((width//2 - 150, y), subtitle, fill=(85, 85, 85), font=body_font)
    y += 80

    # ===== MORNING STARTUP =====
    # Time box
    draw.rectangle([40, y-10, width-40, y+40], fill=color_time, outline=color_dark, width=2)
    draw.text((50, y), "6:00 AM - MORNING STARTUP", fill=color_dark, font=heading_font)
    y += 70

    # Admin box
    draw.rectangle([40, y, 350, y+140], fill=color_admin, outline=color_border, width=2)
    draw.text((50, y+10), "ADMIN", fill=color_dark, font=heading_font)
    draw.text((50, y+45), "- Login & Dashboard view", fill=color_text, font=small_font)
    draw.text((50, y+65), "- Check low-stock items", fill=color_text, font=small_font)
    draw.text((50, y+85), "- Review reconciliation", fill=color_text, font=small_font)
    draw.text((50, y+105), "- Prepare dispatch queue", fill=color_text, font=small_font)

    # Vendor box
    draw.rectangle([1250, y, 1560, y+140], fill=color_vendor, outline=color_border, width=2)
    draw.text((1260, y+10), "VENDOR", fill=color_dark, font=heading_font)
    draw.text((1260, y+45), "- Login & accept dispatch", fill=color_text, font=small_font)
    draw.text((1260, y+65), "- Physically count items", fill=color_text, font=small_font)
    draw.text((1260, y+85), "- Confirm cart readiness", fill=color_text, font=small_font)
    draw.text((1260, y+105), "- Prepare for delivery", fill=color_text, font=small_font)

    y += 160

    # Arrow
    draw.line([(700, y-30), (700, y+10)], fill=color_dark, width=3)
    draw.polygon([(700, y+10), (690, y), (710, y)], fill=color_dark)

    # Dispatch Process
    draw.rectangle([40, y, width-40, y+80], fill=color_success, outline=(39, 174, 96), width=2)
    draw.text((50, y+10), "P3: Dispatch Approval & Route Optimization", fill=color_dark, font=heading_font)
    draw.text((50, y+45), "Admin approves load-out  |  OSRM optimizes routes  |  WebSocket broadcasts to vendors", fill=color_text, font=body_font)

    y += 110

    # ===== THROUGHOUT THE DAY =====
    draw.rectangle([40, y-10, width-40, y+40], fill=color_time, outline=color_dark, width=2)
    draw.text((50, y), "6:30 AM - 5:00 PM - DAILY OPERATIONS", fill=color_dark, font=heading_font)
    y += 70

    # Three operation boxes
    time_periods = [
        ("Morning\n(6:30-12:00)", "- Vendors stream GPS\n- Admin monitors map\n- Sales recording\n- Inventory updates\n- Low-stock alerts", color_admin),
        ("Afternoon\n(12:00-5:00)", "- Peak sales period\n- Multiple transactions\n- Inventory deductions\n- New dispatch approvals\n- Route optimizations", color_vendor),
        ("Continuous\n(All Day)", "- P2: Sales recording\n- P4: Location tracking\n- WebSocket events\n- Quadrant updates\n- Real-time sync", color_process),
    ]

    box_width = (width - 120) // 3
    for i, (period, items, color) in enumerate(time_periods):
        x = 40 + (i * (box_width + 20))
        draw.rectangle([x, y, x+box_width, y+160], fill=color, outline=color_border, width=1)
        draw.text((x+10, y+10), period, fill=color_dark, font=heading_font)
        draw.text((x+10, y+60), items, fill=color_text, font=small_font)

    y += 180

    # Key processes
    draw.rectangle([40, y, width-40, y+80], fill=color_process, outline=(40, 116, 166), width=2)
    draw.text((50, y+10), "Core Processes (Parallel Execution)", fill=color_dark, font=heading_font)
    draw.text((50, y+45), "P2: Sales & Inventory  |  P3: Dispatch Management  |  P4: Location Tracking  |  Real-time WebSocket", fill=color_text, font=body_font)

    y += 110

    # ===== EVENING RECONCILIATION =====
    draw.rectangle([40, y-10, width-40, y+40], fill=color_time, outline=color_dark, width=2)
    draw.text((50, y), "5:00 PM - 8:00 PM - EVENING RECONCILIATION", fill=color_dark, font=heading_font)
    y += 70

    # Steps
    steps = [
        ("Step 1\nReturn", "Vendor submits\nreturn request\n(unsold items)", color_vendor),
        ("Step 2\nAuto Reconcile", "Compare expected\nvs actual items\nand revenue", color_process),
        ("Step 3\nAdmin Review", "Review discrepancies\nif any issues\nfound", color_admin),
        ("Step 4\nArchive", "Dispatch\narchived", color_success),
    ]

    step_width = (width - 120) // 4
    for i, (title, body, color) in enumerate(steps):
        x = 40 + (i * (step_width + 10))
        draw.rectangle([x, y, x+step_width, y+120], fill=color, outline=color_border, width=1)
        draw.text((x+10, y+10), title, fill=color_dark, font=heading_font)
        draw.text((x+10, y+50), body, fill=color_text, font=small_font)

        # Arrow between steps (except last)
        if i < len(steps) - 1:
            x_arrow = x + step_width + 5
            draw.line([(x_arrow, y+60), (x_arrow+5, y+60)], fill=color_dark, width=3)
            draw.polygon([(x_arrow+5, y+60), (x_arrow, y+55), (x_arrow, y+65)], fill=color_dark)

    y += 150

    # ===== NIGHT REPORTING =====
    draw.rectangle([40, y-10, width-40, y+40], fill=color_time, outline=color_dark, width=2)
    draw.text((50, y), "8:00 PM - 2:00 AM - NIGHT REPORTING & FORECASTING", fill=color_dark, font=heading_font)
    y += 70

    draw.rectangle([40, y, width-40, y+200], fill=(235, 222, 240), outline=(142, 68, 173), width=2)
    draw.text((50, y+10), "P5: Generate Reports & Forecasting", fill=color_dark, font=heading_font)

    # Three columns
    col_width = (width - 120) // 3

    sections = [
        ("Daily Summary", "- Total sales amount\n- Transaction count\n- Revenue by category\n- Stock levels\n- Active vendors", 40),
        ("Forecasts", "- Demand trend\n- Stock projections\n- Revenue forecasts\n- Reorder dates\n- Vendor ranking", 40 + col_width + 20),
        ("Distribution", "- Email report\n- Dashboard update\n- Alerts triggered\n- Data archived\n- Exports ready", 40 + (col_width + 20)*2),
    ]

    for title, items, x in sections:
        draw.text((x+10, y+50), title, fill=color_dark, font=heading_font)
        draw.text((x+10, y+90), items, fill=color_text, font=small_font)

    y += 220

    # ===== KEY METRICS =====
    draw.rectangle([40, y-10, width-40, y+40], fill=(213, 244, 230), outline=(22, 160, 133), width=2)
    draw.text((50, y), "KEY METRICS & KPIs MONITORED", fill=color_dark, font=heading_font)
    y += 70

    kpis = [
        ("Sales KPIs", "- Today's total sales\n- Transaction count\n- Revenue by category\n- Payment breakdown", 40),
        ("Inventory KPIs", "- Current stock levels\n- Low-stock items\n- Reorder dates\n- Turnover ratio", 40 + 380),
        ("Dispatch KPIs", "- Active count\n- Accuracy rate\n- Avg duration\n- Vendor ranking", 40 + 760),
        ("Location KPIs", "- Active vendors\n- Quadrant heatmap\n- Update frequency\n- Last timestamp", 40 + 1140),
    ]

    for title, items, x in kpis:
        draw.rectangle([x, y, x+350, y+140], fill=(209, 242, 235), outline=(22, 160, 133), width=1)
        draw.text((x+10, y+10), title, fill=color_dark, font=heading_font)
        draw.text((x+10, y+50), items, fill=color_text, font=small_font)

    y += 160

    # ===== EXTERNAL SYSTEMS =====
    draw.rectangle([40, y-10, width-40, y+40], fill=(250, 219, 216), outline=(192, 57, 43), width=2)
    draw.text((50, y), "EXTERNAL SYSTEMS & ENTITIES", fill=color_dark, font=heading_font)
    y += 70

    systems = [
        ("Supabase\nDB", 40),
        ("OSRM\nRouter", 340),
        ("Redis\nCache", 640),
        ("Socket.io\nWebSocket", 940),
        ("Mobile\nGPS", 1240),
    ]

    for system, x in systems:
        draw.rectangle([x, y, x+280, y+100], fill=(250, 219, 216), outline=(192, 57, 43), width=1)
        draw.text((x+20, y+25), system, fill=color_dark, font=heading_font)

    y += 130

    # Footer
    footer = "SIOMIACA Operational Framework v1.0 | Last Updated: 2026-04-23"
    draw.text((width//2 - 250, y), footer, fill=(127, 140, 141), font=small_font)

    # Save images
    img.save('SIOMIACA_Operational_Framework.png')
    print("[OK] PNG created: SIOMIACA_Operational_Framework.png")

    img.save('SIOMIACA_Operational_Framework.jpg', 'JPEG', quality=95)
    print("[OK] JPEG created: SIOMIACA_Operational_Framework.jpg")

if __name__ == '__main__':
    create_operational_visual()
