from PIL import Image, ImageDraw, ImageFont
import math

output_path = 'SIOMIACA_DFD_Level1_Professional.png'

canvas_width = 2800
canvas_height = 2000
img = Image.new('RGB', (canvas_width, canvas_height), (255, 255, 255))
draw = ImageDraw.Draw(img)

# Colors
color_entity_border = (0, 0, 0)
color_process_bg = (230, 240, 250)
color_process_border = (0, 0, 0)
color_datastore_bg = (245, 245, 245)
color_datastore_border = (0, 0, 0)
color_text = (0, 0, 0)
color_flow = (0, 0, 0)

try:
    font_title = ImageFont.truetype("arial.ttf", 24)
    font_large = ImageFont.truetype("arial.ttf", 16)
    font_medium = ImageFont.truetype("arial.ttf", 13)
    font_small = ImageFont.truetype("arial.ttf", 11)
    font_label = ImageFont.truetype("arial.ttf", 10)
except:
    font_title = font_large = font_medium = font_small = font_label = ImageFont.load_default()

def draw_entity(x, y, w, h, label):
    """Draw external entity (rectangle)"""
    draw.rectangle([x, y, x+w, y+h], fill=(240, 240, 240), outline=color_entity_border, width=2)
    bbox = draw.textbbox((0, 0), label, font=font_medium)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    draw.text((x + (w-text_w)//2, y + (h-text_h)//2), label, fill=color_text, font=font_medium)

def draw_process(x, y, w, h, num, label):
    """Draw process (rounded rectangle with number)"""
    draw.rectangle([x, y, x+w, y+h], fill=color_process_bg, outline=color_process_border, width=2)
    # Draw number
    draw.text((x + 10, y + 8), str(num), fill=color_text, font=font_large)
    # Draw label
    bbox = draw.textbbox((0, 0), label, font=font_small)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    draw.text((x + (w-text_w)//2, y + 35), label, fill=color_text, font=font_small)

def draw_datastore(x, y, w, h, num, label):
    """Draw data store (rectangle with D# label)"""
    draw.rectangle([x, y, x+w, y+h], fill=color_datastore_bg, outline=color_datastore_border, width=2)
    # D# label
    draw.text((x + 5, y + 5), num, fill=color_text, font=font_medium)
    # Store label
    bbox = draw.textbbox((0, 0), label, font=font_label)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    draw.text((x + (w-text_w)//2, y + 30), label, fill=color_text, font=font_label)

def draw_arrow(x1, y1, x2, y2, label="", label_offset=(15, -10)):
    """Draw arrow with label"""
    # Draw line
    draw.line([x1, y1, x2, y2], fill=color_flow, width=2)

    # Draw arrowhead
    if x2 != x1 or y2 != y1:
        angle = math.atan2(y2 - y1, x2 - x1)
        arrow_len = 15
        ax = x2 - arrow_len * math.cos(angle)
        ay = y2 - arrow_len * math.sin(angle)
        draw.polygon([
            (x2, y2),
            (ax - 8*math.sin(angle), ay + 8*math.cos(angle)),
            (ax + 8*math.sin(angle), ay - 8*math.cos(angle))
        ], fill=color_flow)

    # Add label
    if label:
        mid_x = (x1 + x2) // 2 + label_offset[0]
        mid_y = (y1 + y2) // 2 + label_offset[1]
        draw.text((mid_x, mid_y), label, fill=(40, 40, 40), font=font_label)

# Title
draw.text((800, 20), "SIOMIACA DFD Level 1 - Data Flow Diagram", fill=color_text, font=font_title)

# LEFT SIDE - External Entities
draw_entity(50, 150, 180, 90, "Admin\n(Manager)")
draw_entity(50, 1600, 180, 90, "Owner/Admin\n(Dashboard)")
draw_entity(50, 900, 180, 90, "Customer")

# RIGHT SIDE - External Entities
draw_entity(2550, 150, 180, 90, "Vendor\n(Cart Operator)")

# CENTER - Processes (vertical arrangement)
p1_x, p1_y = 800, 150
p2_x, p2_y = 800, 500
p3_x, p3_y = 800, 900
p4_x, p4_y = 800, 1300

draw_process(p1_x, p1_y, 280, 120, "1.0", "Auth & Access\nManagement")
draw_process(p2_x, p2_y, 280, 120, "2.0", "Sales & Inventory\nUpdates")
draw_process(p3_x, p3_y, 280, 120, "3.0", "Dispatch & Routes\nManagement")
draw_process(p4_x, p4_y, 280, 120, "4.0", "Reports &\nForecasting")

# RIGHT SIDE - Data Stores
draw_datastore(1600, 150, 150, 100, "D1", "User\nProfiles")
draw_datastore(1600, 300, 150, 100, "D3", "Supplier\nCatalog")
draw_datastore(1600, 450, 150, 100, "D2", "Sales &\nInventory")
draw_datastore(1600, 750, 150, 100, "D4", "Dispatch\nLogs")
draw_datastore(1600, 900, 150, 100, "D5", "Location\nHistory")
draw_datastore(1600, 1050, 150, 100, "D6", "Quadrant\nCache")

# DATA FLOWS
# From Admin
draw_arrow(230, 195, 800, 195, "User\nCredentials")
draw_arrow(230, 195, 800, 520, "Dispatch\nApprovals")

# From Vendor
draw_arrow(2550, 195, 1080, 195, "User\nCredentials")
draw_arrow(2550, 380, 1080, 540, "Sales\nEntries")
draw_arrow(2550, 380, 1080, 920, "Location\nUpdates")

# From Customer (implied)
draw_arrow(230, 945, 800, 920, "Order\nRequest")

# Process to Data Stores
# P1 to D1 (User Profiles)
draw_arrow(1080, 195, 1600, 195, "User Profile\nDetails")
draw_arrow(1600, 195, 1080, 215, "Auth Token")

# P1 to D3 (Supplier)
draw_arrow(1080, 210, 1600, 320, "Account\nPermissions")

# P2 to D2 (Sales & Inventory)
draw_arrow(1080, 540, 1600, 480, "Sales Records\nInventory Updates")
draw_arrow(1600, 480, 1080, 570, "Low-stock\nNotifications")

# P3 to D4 (Dispatch)
draw_arrow(1080, 940, 1600, 780, "Dispatch\nRecords")

# P3 to D5 (Location)
draw_arrow(1080, 960, 1600, 920, "Location\nData")

# P3 to D6 (Quadrant)
draw_arrow(1080, 975, 1600, 1050, "Quadrant\nAssignment")

# P4 to Data Stores (Reports)
draw_arrow(800, 1420, 1600, 500, "Query Sales\n& Inventory")
draw_arrow(800, 1420, 1600, 800, "Query Dispatch\nHistory")
draw_arrow(800, 1420, 1600, 950, "Query Location\nData")

# Output flows
draw_arrow(1080, 180, 2550, 190, "Auth\nStatus")
draw_arrow(1080, 540, 2550, 380, "Inventory\nNotifications")
draw_arrow(1080, 950, 2550, 380, "Location\nUpdates")
draw_arrow(940, 1300, 230, 1645, "Daily\nReports")

# Back to Admin
draw_arrow(800, 1300, 140, 1645, "Forecasts\n& Summaries")

# LEGEND
legend_y = 1700
draw.text((100, legend_y), "LEGEND:", fill=color_text, font=font_large)

# Legend items
draw_entity(120, legend_y + 50, 100, 60, "External\nEntity")
draw.text((240, legend_y + 75), "- System user/actor", fill=color_text, font=font_label)

draw_process(350, legend_y + 45, 100, 70, "N", "Process")
draw.text((480, legend_y + 75), "- Numbered transformation (N.0)", fill=color_text, font=font_label)

draw_datastore(650, legend_y + 50, 80, 60, "D#", "Data\nStore")
draw.text((760, legend_y + 75), "- Numbered data repository (D#)", fill=color_text, font=font_label)

# Metadata
draw.text((1500, 1900), "SIOMIACA v1.0 | Generated: April 23, 2026 | DFD Level 1",
          fill=(100, 100, 100), font=font_small)

# Save
img.save(output_path, 'PNG')
print(f"[OK] Professional DFD Level 1 created!")
print(f"[OK] File: {output_path}")
print(f"[OK] Size: {canvas_width}x{canvas_height} pixels")
print(f"[OK] Layout: Traditional vertical flowing DFD format")
