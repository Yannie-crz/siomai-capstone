#!/usr/bin/env python3
"""
Generate Use Case Diagram as SVG image
"""

def create_usecase_svg():
    svg = '''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1500" viewBox="0 0 2000 1500">
  <style>
    .title { font-size: 26px; font-weight: bold; fill: white; text-anchor: middle; }
    .actor { font-size: 14px; font-weight: bold; fill: #01579B; text-anchor: middle; }
    .usecase { font-size: 12px; fill: #1B5E20; text-anchor: middle; }
    .label { font-size: 13px; font-weight: bold; fill: #333; }
    .system-label { font-size: 12px; font-weight: bold; fill: #0D47A1; }
  </style>

  <!-- Background -->
  <rect width="2000" height="1500" fill="#ffffff"/>

  <!-- Title -->
  <rect x="250" y="15" width="1500" height="55" fill="#2C3E50" rx="5"/>
  <text x="1000" y="50" class="title">BCD SIOMAI - USE CASE DIAGRAM</text>

  <!-- System Boundary -->
  <rect x="350" y="90" width="1300" height="1300" fill="none" stroke="#0D47A1" stroke-width="2" stroke-dasharray="5,5" rx="10"/>
  <text x="370" y="110" class="system-label">BCD SIOMAI SYSTEM</text>

  <!-- ADMIN ACTOR (LEFT) -->
  <circle cx="200" cy="400" r="40" fill="#B3E5FC" stroke="#01579B" stroke-width="2.5"/>
  <ellipse cx="200" cy="370" rx="12" ry="15" fill="#01579B"/>
  <path d="M 200 385 L 200 430 M 170 405 L 230 405" stroke="#01579B" stroke-width="2.5" fill="none"/>
  <path d="M 170 440 L 185 460 M 230 440 L 215 460" stroke="#01579B" stroke-width="2.5" fill="none"/>
  <text x="200" y="495" class="actor" text-anchor="middle">ADMIN/OWNER</text>

  <!-- VENDOR ACTOR (RIGHT) -->
  <circle cx="1800" cy="400" r="40" fill="#FFE0B2" stroke="#E65100" stroke-width="2.5"/>
  <ellipse cx="1800" cy="370" rx="12" ry="15" fill="#E65100"/>
  <path d="M 1800 385 L 1800 430 M 1770 405 L 1830 405" stroke="#E65100" stroke-width="2.5" fill="none"/>
  <path d="M 1770 440 L 1785 460 M 1830 440 L 1815 460" stroke="#E65100" stroke-width="2.5" fill="none"/>
  <text x="1800" y="495" class="actor" text-anchor="middle">VENDOR</text>

  <!-- ADMIN USE CASES (LEFT SIDE) -->
  <ellipse cx="550" cy="180" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="185" class="usecase">UC1: View Dashboard</text>

  <ellipse cx="550" cy="260" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="265" class="usecase">UC2: Manage Users</text>

  <ellipse cx="550" cy="340" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="345" class="usecase">UC3: Review Inventory</text>

  <ellipse cx="550" cy="420" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="425" class="usecase">UC4: Approve Dispatch</text>

  <ellipse cx="550" cy="500" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="505" class="usecase">UC5: Reconcile Orders</text>

  <ellipse cx="550" cy="580" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="585" class="usecase">UC6: View Reports</text>

  <ellipse cx="550" cy="660" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="665" class="usecase">UC7: Manage Suppliers</text>

  <ellipse cx="550" cy="740" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="550" y="745" class="usecase">UC8: Monitor Locations</text>

  <!-- VENDOR USE CASES (RIGHT SIDE) -->
  <ellipse cx="1450" cy="180" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="185" class="usecase">UC9: Login</text>

  <ellipse cx="1450" cy="260" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="265" class="usecase">UC10: View Dashboard</text>

  <ellipse cx="1450" cy="340" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="345" class="usecase">UC11: Record Sales</text>

  <ellipse cx="1450" cy="420" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="425" class="usecase">UC12: Stream GPS</text>

  <ellipse cx="1450" cy="500" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="505" class="usecase">UC13: Accept Dispatch</text>

  <ellipse cx="1450" cy="580" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="585" class="usecase">UC14: Return Items</text>

  <ellipse cx="1450" cy="660" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="665" class="usecase">UC15: Track Route</text>

  <ellipse cx="1450" cy="740" rx="90" ry="40" fill="#C8E6C9" stroke="#1B5E20" stroke-width="2"/>
  <text x="1450" y="745" class="usecase">UC16: Request Support</text>

  <!-- CORE SYSTEM USE CASES (CENTER) -->
  <ellipse cx="800" cy="900" rx="80" ry="35" fill="#FFE082" stroke="#F57F17" stroke-width="2"/>
  <text x="800" y="905" class="usecase">UC_AUTH: Authenticate</text>

  <ellipse cx="1000" cy="900" rx="80" ry="35" fill="#FFE082" stroke="#F57F17" stroke-width="2"/>
  <text x="1000" y="905" class="usecase">UC_INV: Update Inventory</text>

  <ellipse cx="1200" cy="900" rx="80" ry="35" fill="#FFE082" stroke="#F57F17" stroke-width="2"/>
  <text x="1200" y="905" class="usecase">UC_DISP: Process Dispatch</text>

  <ellipse cx="800" cy="1020" rx="80" ry="35" fill="#FFE082" stroke="#F57F17" stroke-width="2"/>
  <text x="800" y="1025" class="usecase">UC_LOC: Track Location</text>

  <ellipse cx="1000" cy="1020" rx="80" ry="35" fill="#FFE082" stroke="#F57F17" stroke-width="2"/>
  <text x="1000" y="1025" class="usecase">UC_SALES: Record Sale</text>

  <ellipse cx="1200" cy="1020" rx="80" ry="35" fill="#FFE082" stroke="#F57F17" stroke-width="2"/>
  <text x="1200" y="1025" class="usecase">UC_RECON: Reconcile</text>

  <!-- ADMIN TO USECASES CONNECTIONS -->
  <line x1="260" y1="390" x2="460" y2="180" stroke="#333" stroke-width="1.5"/>
  <line x1="260" y1="410" x2="460" y2="260" stroke="#333" stroke-width="1.5"/>
  <line x1="270" y1="430" x2="460" y2="340" stroke="#333" stroke-width="1.5"/>
  <line x1="280" y1="450" x2="470" y2="420" stroke="#333" stroke-width="1.5"/>
  <line x1="275" y1="460" x2="460" y2="500" stroke="#333" stroke-width="1.5"/>
  <line x1="265" y1="470" x2="460" y2="580" stroke="#333" stroke-width="1.5"/>
  <line x1="255" y1="460" x2="460" y2="660" stroke="#333" stroke-width="1.5"/>
  <line x1="260" y1="430" x2="460" y2="740" stroke="#333" stroke-width="1.5"/>

  <!-- VENDOR TO USECASES CONNECTIONS -->
  <line x1="1740" y1="390" x2="1540" y2="180" stroke="#333" stroke-width="1.5"/>
  <line x1="1740" y1="410" x2="1540" y2="260" stroke="#333" stroke-width="1.5"/>
  <line x1="1730" y1="430" x2="1540" y2="340" stroke="#333" stroke-width="1.5"/>
  <line x1="1720" y1="450" x2="1530" y2="420" stroke="#333" stroke-width="1.5"/>
  <line x1="1725" y1="460" x2="1540" y2="500" stroke="#333" stroke-width="1.5"/>
  <line x1="1735" y1="470" x2="1540" y2="580" stroke="#333" stroke-width="1.5"/>
  <line x1="1745" y1="460" x2="1540" y2="660" stroke="#333" stroke-width="1.5"/>
  <line x1="1740" y1="430" x2="1540" y2="740" stroke="#333" stroke-width="1.5"/>

  <!-- INCLUDE RELATIONSHIPS (Center) -->
  <path d="M 550 220 L 820 870" stroke="#FF0000" stroke-width="1.5" stroke-dasharray="3,3" fill="none" marker-end="url(#arrowred)"/>
  <text x="620" y="540" fill="#FF0000" font-size="9">include</text>

  <path d="M 550 300 L 1000 870" stroke="#FF0000" stroke-width="1.5" stroke-dasharray="3,3" fill="none"/>
  <text x="700" y="580" fill="#FF0000" font-size="9">include</text>

  <path d="M 550 540 L 1200 1050" stroke="#FF0000" stroke-width="1.5" stroke-dasharray="3,3" fill="none"/>
  <text x="800" y="800" fill="#FF0000" font-size="9">include</text>

  <path d="M 1450 220 L 1170 870" stroke="#FF0000" stroke-width="1.5" stroke-dasharray="3,3" fill="none"/>
  <text x="1250" y="540" fill="#FF0000" font-size="9">include</text>

  <path d="M 1450 380 L 1030 1050" stroke="#FF0000" stroke-width="1.5" stroke-dasharray="3,3" fill="none"/>
  <text x="1200" y="700" fill="#FF0000" font-size="9">include</text>

  <!-- Legend -->
  <rect x="100" y="1250" width="1800" height="200" fill="#F5F5F5" stroke="#999" stroke-width="1" rx="3"/>
  <text x="120" y="1280" class="label">LEGEND:</text>

  <rect x="350" y="1290" width="100" height="50" fill="#C8E6C9" stroke="#1B5E20" stroke-width="1.5" rx="3"/>
  <text x="400" y="1320" class="usecase" text-anchor="middle">Use Case</text>

  <circle cx="620" cy="1315" r="25" fill="#B3E5FC" stroke="#01579B" stroke-width="2"/>
  <text x="620" y="1323" class="usecase" text-anchor="middle">Actor</text>

  <path d="M 850 1295 L 900 1340" stroke="#FF0000" stroke-width="2" stroke-dasharray="3,3" fill="none"/>
  <text x="910" y="1320" font-size="11" fill="#FF0000" font-weight="bold">Include (required)</text>

  <path d="M 1200 1295 L 1250 1340" stroke="#0000FF" stroke-width="2" stroke-dasharray="3,3" fill="none"/>
  <text x="1260" y="1320" font-size="11" fill="#0000FF" font-weight="bold">Extend (optional)</text>

  <text x="120" y="1370" class="usecase" style="font-size: 11px;">16 Use Cases | 8 Admin Scenarios | 8 Vendor Scenarios | 8 Core System Processes</text>
</svg>'''
    return svg

if __name__ == '__main__':
    svg_content = create_usecase_svg()
    with open('BCD_Siomai_UseCases.svg', 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print('OK - BCD_Siomai_UseCases.svg created')
