from PIL import Image, ImageDraw, ImageFont
import math
import os

output_dir = os.getcwd()
output_path = os.path.join(output_dir, 'SIOMIACA_DFD_Level1.png')

canvas_width = 2400
canvas_height = 1600
img = Image.new('RGB', (canvas_width, canvas_height), (255, 255, 255))
draw = ImageDraw.Draw(img)

# Colors
color_entity = (200, 200, 200)
color_entity_border = (0, 0, 0)
color_p1 = (173, 216, 230)
color_p2 = (144, 238, 144)
color_p3 = (255, 165, 0)
color_p4 = (255, 192, 203)
color_p5 = (216, 191, 216)
color_d1_d6 = (211, 211, 211)
color_external = (200, 220, 255)
color_text = (0, 0, 0)
color_lines = (100, 100, 100)

try:
    font_large = ImageFont.truetype("arial.ttf", 20)
    font_medium = ImageFont.truetype("arial.ttf", 14)
    font_small = ImageFont.truetype("arial.ttf", 11)
except:
    font_large = font_medium = font_small = ImageFont.load_default()

def draw_rectangle(x, y, w, h, fill, border, label, font):
    draw.rectangle([x, y, x+w, y+h], fill=fill, outline=border, width=2)
    if label:
        bbox = draw.textbbox((0, 0), label, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        text_x = x + (w - text_width) // 2
        text_y = y + (h - text_height) // 2
        draw.text((text_x, text_y), label, fill=color_text, font=font)

def draw_circle(x, y, r, fill, border, label, font):
    draw.ellipse([x-r, y-r, x+r, y+r], fill=fill, outline=border, width=2)
    if label:
        bbox = draw.textbbox((0, 0), label, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        text_x = x - text_width // 2
        text_y = y - text_height // 2
        draw.text((text_x, text_y), label, fill=color_text, font=font)

def draw_datastore(x, y, w, h, label, font):
    draw.line([x, y, x+w, y], fill=color_lines, width=2)
    draw.line([x, y+h, x+w, y+h], fill=color_lines, width=2)
    draw.rectangle([x, y+5, x+w, y+h-5], fill=color_d1_d6, outline=color_lines, width=1)
    if label:
        bbox = draw.textbbox((0, 0), label, font=font)
        text_width = bbox[2] - bbox[0]
        text_x = x + (w - text_width) // 2
        text_y = y + (h - 25) // 2
        draw.text((text_x, text_y), label, fill=color_text, font=font)

def draw_arrow(x1, y1, x2, y2):
    draw.line([x1, y1, x2, y2], fill=color_lines, width=2)
    if x2 != x1 or y2 != y1:
        angle = math.atan2(y2 - y1, x2 - x1)
        arrow_size = 10
        ax = x2 - arrow_size * math.cos(angle)
        ay = y2 - arrow_size * math.sin(angle)
        draw.line([x2, y2, ax - arrow_size*math.sin(angle), ay + arrow_size*math.cos(angle)], fill=color_lines, width=2)
        draw.line([x2, y2, ax + arrow_size*math.sin(angle), ay - arrow_size*math.cos(angle)], fill=color_lines, width=2)

# Title
draw.text((850, 20), "SIOMIACA - DFD Level 1 Diagram", fill=color_text, font=font_large)
draw.text((700, 55), "Siomai Cart Management & Allocation System", fill=(80, 80, 80), font=font_small)

# LEFT - External Entities
draw_rectangle(30, 160, 140, 80, color_entity, color_entity_border, "Vendor\n(Cart Op.)", font_medium)
draw_rectangle(30, 320, 140, 80, color_entity, color_entity_border, "Admin\n(Manager)", font_medium)
draw_rectangle(30, 480, 140, 80, color_entity, color_entity_border, "Customer", font_medium)

# CENTER - Processes
px = [360, 680, 1000, 1320, 1640]
labels = ["P1\nAuth &\nAccess", "P2\nSales &\nInventory", "P3\nDispatch &\nRoutes", "P4\nLocation\nTracking", "P5\nReports &\nForecasting"]
colors = [color_p1, color_p2, color_p3, color_p4, color_p5]
for i in range(5):
    draw_circle(px[i], 120, 55, colors[i], color_entity_border, labels[i], font_medium)

# BOTTOM - Data Stores
dx = [300, 580, 860, 1140, 1420, 1700]
ds_labels = ["D1\nUser\nProfiles", "D2\nSales &\nInventory", "D3\nSupplier\nCatalog", "D4\nDispatch\nLogs", "D5\nLocation\nHistory", "D6\nQuadrant\nCache"]
for i in range(6):
    draw_datastore(dx[i], 750, 140, 100, ds_labels[i], font_small)

# RIGHT - External Services
draw_rectangle(2100, 100, 140, 70, color_external, color_entity_border, "OSRM\nRouting", font_medium)
draw_rectangle(2100, 200, 140, 70, color_external, color_entity_border, "Supabase\nDB", font_medium)
draw_rectangle(2100, 300, 140, 70, color_external, color_entity_border, "Redis\nCache", font_medium)

# Data flows
draw_arrow(170, 200, 330, 130)  # Vendor to P1
draw_arrow(170, 200, 650, 140)  # Vendor to P2
draw_arrow(170, 280, 970, 150)  # Vendor to P3
draw_arrow(170, 320, 1290, 160) # Vendor to P4

draw_arrow(170, 360, 330, 160)  # Admin to P1
draw_arrow(170, 360, 990, 150)  # Admin to P3
draw_arrow(170, 360, 1660, 160) # Admin to P5

# Processes to Data Stores
for i in range(5):
    draw_arrow(px[i], 175, dx[i] + 70, 750)

# P3 to OSRM
draw_arrow(1040, 120, 2100, 130)
draw_arrow(2100, 150, 1040, 140)

# P3 to Supabase
draw_arrow(1020, 150, 2100, 230)

# P5 output
draw_arrow(1650, 175, 170, 350)

# Legend
gy = 1320
draw.text((80, gy), "LEGEND:", fill=color_text, font=font_large)

# Legend items
draw_rectangle(80, gy + 50, 60, 40, color_entity, color_entity_border, "", font_small)
draw.text((160, gy + 60), "External Entity (Actor/System)", fill=color_text, font=font_small)

draw_circle(200, gy + 70, 25, color_p1, color_entity_border, "P", font_small)
draw.text((240, gy + 60), "Process (numbered P1-P5)", fill=color_text, font=font_small)

draw_datastore(320, gy + 50, 60, 40, "", font_small)
draw.text((400, gy + 60), "Data Store (numbered D1-D6)", fill=color_text, font=font_small)

draw_rectangle(600, gy + 50, 60, 40, color_external, color_entity_border, "", font_small)
draw.text((680, gy + 60), "External Service/API", fill=color_text, font=font_small)

# Metadata
draw.text((1400, 1500), "Generated: April 23, 2026 | SIOMIACA v1.0", fill=(120, 120, 120), font=font_small)

# Save
img.save(output_path, 'PNG')
print(f"[OK] DFD Level 1 PNG created successfully!")
print(f"[OK] File saved: {output_path}")
print(f"[OK] Image dimensions: {canvas_width}x{canvas_height} pixels")
print(f"[OK] Ready to view and share!")
