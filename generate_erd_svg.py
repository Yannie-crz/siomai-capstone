#!/usr/bin/env python3
"""
Generate ERD as SVG image
"""

def create_erd_svg():
    svg = '''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1400" viewBox="0 0 2400 1400">
  <style>
    .title { font-size: 28px; font-weight: bold; fill: white; text-anchor: middle; }
    .table-header { font-size: 14px; font-weight: bold; fill: white; text-anchor: middle; }
    .field { font-size: 11px; fill: black; font-family: monospace; }
    .pk { fill: #FFF9C4; font-weight: bold; }
    .fk { fill: #FFCCBC; }
    .uk { fill: #C8E6C9; font-weight: bold; }
    .line { stroke: #333; stroke-width: 1.5; }
    .relation-line { stroke: #0D47A1; stroke-width: 2; }
  </style>

  <!-- Title background -->
  <rect x="400" y="20" width="1600" height="60" fill="#2C3E50" rx="5"/>
  <text x="1200" y="55" class="title">BCD SIOMAI - ENTITY RELATIONSHIP DIAGRAM</text>

  <!-- Table: users -->
  <rect x="100" y="120" width="250" height="280" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="100" y="120" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="225" y="142" class="table-header">USERS</text>
  <text x="110" y="160" class="field pk">PK user_id: UUID</text>
  <text x="110" y="180" class="field pk">UK email: VARCHAR</text>
  <text x="110" y="200" class="field">password: VARCHAR</text>
  <text x="110" y="220" class="field">role: ENUM</text>
  <text x="110" y="240" class="field">full_name: VARCHAR</text>
  <text x="110" y="260" class="field">phone: VARCHAR</text>
  <text x="110" y="280" class="field">status: ENUM</text>
  <text x="110" y="300" class="field">created_at: TIMESTAMP</text>
  <text x="110" y="320" class="field">updated_at: TIMESTAMP</text>
  <text x="110" y="340" class="field">deleted_at: TIMESTAMP</text>
  <text x="110" y="360" class="field">last_login: TIMESTAMP</text>
  <text x="110" y="380" class="field">vendor_tier: VARCHAR</text>

  <!-- Table: carts -->
  <rect x="420" y="120" width="250" height="280" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="420" y="120" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="545" y="142" class="table-header">CARTS</text>
  <text x="430" y="160" class="field pk">PK cart_id: UUID</text>
  <text x="430" y="180" class="field fk">FK vendor_id: UUID</text>
  <text x="430" y="200" class="field uk">UK cart_number: VARCHAR</text>
  <text x="430" y="220" class="field">cart_name: VARCHAR</text>
  <text x="430" y="240" class="field">capacity_items: INT</text>
  <text x="430" y="260" class="field">capacity_weight_kg: DECIMAL</text>
  <text x="430" y="280" class="field">current_location_lat: DECIMAL</text>
  <text x="430" y="300" class="field">current_location_lng: DECIMAL</text>
  <text x="430" y="320" class="field">current_quadrant: VARCHAR</text>
  <text x="430" y="340" class="field">status: ENUM</text>
  <text x="430" y="360" class="field">last_sync: TIMESTAMP</text>
  <text x="430" y="380" class="field">created_at: TIMESTAMP</text>

  <!-- Table: inventory -->
  <rect x="740" y="120" width="250" height="310" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="740" y="120" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="865" y="142" class="table-header">INVENTORY</text>
  <text x="750" y="160" class="field pk">PK product_id: UUID</text>
  <text x="750" y="180" class="field uk">UK product_code: VARCHAR</text>
  <text x="750" y="200" class="field">product_name: VARCHAR</text>
  <text x="750" y="220" class="field">category: VARCHAR</text>
  <text x="750" y="240" class="field">unit: VARCHAR</text>
  <text x="750" y="260" class="field">unit_price: DECIMAL</text>
  <text x="750" y="280" class="field">cost_price: DECIMAL</text>
  <text x="750" y="300" class="field">current_stock: INT</text>
  <text x="750" y="320" class="field">min_stock_threshold: INT</text>
  <text x="750" y="340" class="field">reorder_quantity: INT</text>
  <text x="750" y="360" class="field">status: ENUM</text>
  <text x="750" y="380" class="field">is_bestseller: BOOLEAN</text>
  <text x="750" y="400" class="field">created_at: TIMESTAMP</text>
  <text x="750" y="420" class="field">updated_at: TIMESTAMP</text>

  <!-- Table: suppliers -->
  <rect x="1060" y="120" width="250" height="260" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="1060" y="120" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="1185" y="142" class="table-header">SUPPLIERS</text>
  <text x="1070" y="160" class="field pk">PK supplier_id: UUID</text>
  <text x="1070" y="180" class="field">supplier_name: VARCHAR</text>
  <text x="1070" y="200" class="field">contact_person: VARCHAR</text>
  <text x="1070" y="220" class="field">phone: VARCHAR</text>
  <text x="1070" y="240" class="field">email: VARCHAR</text>
  <text x="1070" y="260" class="field">address: TEXT</text>
  <text x="1070" y="280" class="field">city: VARCHAR</text>
  <text x="1070" y="300" class="field">payment_terms: VARCHAR</text>
  <text x="1070" y="320" class="field">status: ENUM</text>
  <text x="1070" y="340" class="field">rating: DECIMAL</text>
  <text x="1070" y="360" class="field">created_at: TIMESTAMP</text>
  <text x="1070" y="380" class="field">updated_at: TIMESTAMP</text>

  <!-- Table: sales -->
  <rect x="100" y="500" width="250" height="320" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="100" y="500" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="225" y="522" class="table-header">SALES</text>
  <text x="110" y="540" class="field pk">PK sale_id: UUID</text>
  <text x="110" y="560" class="field fk">FK vendor_id: UUID</text>
  <text x="110" y="580" class="field fk">FK cart_id: UUID</text>
  <text x="110" y="600" class="field fk">FK product_id: UUID</text>
  <text x="110" y="620" class="field">quantity_sold: INT</text>
  <text x="110" y="640" class="field">unit_price: DECIMAL</text>
  <text x="110" y="660" class="field">total_amount: DECIMAL</text>
  <text x="110" y="680" class="field">payment_method: VARCHAR</text>
  <text x="110" y="700" class="field">customer_name: VARCHAR</text>
  <text x="110" y="720" class="field">location_lat: DECIMAL</text>
  <text x="110" y="740" class="field">location_lng: DECIMAL</text>
  <text x="110" y="760" class="field">is_confirmed: BOOLEAN</text>
  <text x="110" y="780" class="field">created_at: TIMESTAMP</text>

  <!-- Table: dispatches -->
  <rect x="420" y="500" width="250" height="310" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="420" y="500" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="545" y="522" class="table-header">DISPATCHES</text>
  <text x="430" y="540" class="field pk">PK dispatch_id: UUID</text>
  <text x="430" y="560" class="field fk">FK cart_id: UUID</text>
  <text x="430" y="580" class="field fk">FK vendor_id: UUID</text>
  <text x="430" y="600" class="field">dispatch_date: DATE</text>
  <text x="430" y="620" class="field">dispatch_time: TIME</text>
  <text x="430" y="640" class="field">status: ENUM</text>
  <text x="430" y="660" class="field">expected_return_time: DATETIME</text>
  <text x="430" y="680" class="field">actual_return_time: DATETIME</text>
  <text x="430" y="700" class="field">total_expected_revenue: DECIMAL</text>
  <text x="430" y="720" class="field">total_actual_revenue: DECIMAL</text>
  <text x="430" y="740" class="field">revenue_variance: DECIMAL</text>
  <text x="430" y="760" class="field">variance_reason: VARCHAR</text>
  <text x="430" y="780" class="field">created_at: TIMESTAMP</text>

  <!-- Table: dispatch_items -->
  <rect x="740" y="500" width="250" height="340" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="740" y="500" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="865" y="522" class="table-header">DISPATCH_ITEMS</text>
  <text x="750" y="540" class="field pk">PK dispatch_item_id: UUID</text>
  <text x="750" y="560" class="field fk">FK dispatch_id: UUID</text>
  <text x="750" y="580" class="field fk">FK product_id: UUID</text>
  <text x="750" y="600" class="field">quantity_loaded: INT</text>
  <text x="750" y="620" class="field">quantity_sold: INT</text>
  <text x="750" y="640" class="field">quantity_returned: INT</text>
  <text x="750" y="660" class="field">quantity_used_personal: INT</text>
  <text x="750" y="680" class="field">quantity_lost: INT</text>
  <text x="750" y="700" class="field">expected_revenue: DECIMAL</text>
  <text x="750" y="720" class="field">actual_revenue: DECIMAL</text>
  <text x="750" y="740" class="field">discrepancy_qty: INT</text>
  <text x="750" y="760" class="field">reconciliation_status: ENUM</text>
  <text x="750" y="780" class="field">reconciled_at: TIMESTAMP</text>

  <!-- Table: locations -->
  <rect x="1060" y="500" width="250" height="310" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="1060" y="500" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="1185" y="522" class="table-header">LOCATIONS</text>
  <text x="1070" y="540" class="field pk">PK location_id: UUID</text>
  <text x="1070" y="560" class="field fk">FK vendor_id: UUID</text>
  <text x="1070" y="580" class="field fk">FK cart_id: UUID</text>
  <text x="1070" y="600" class="field">latitude: DECIMAL</text>
  <text x="1070" y="620" class="field">longitude: DECIMAL</text>
  <text x="1070" y="640" class="field">accuracy_meters: FLOAT</text>
  <text x="1070" y="660" class="field">altitude_meters: FLOAT</text>
  <text x="1070" y="680" class="field">speed_kmh: FLOAT</text>
  <text x="1070" y="700" class="field">bearing_degrees: FLOAT</text>
  <text x="1070" y="720" class="field">quadrant_code: VARCHAR</text>
  <text x="1070" y="740" class="field">timestamp: TIMESTAMP</text>
  <text x="1070" y="760" class="field">sync_status: ENUM</text>
  <text x="1070" y="780" class="field">is_active: BOOLEAN</text>

  <!-- Table: expenses -->
  <rect x="100" y="880" width="250" height="310" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="100" y="880" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="225" y="902" class="table-header">EXPENSES</text>
  <text x="110" y="920" class="field pk">PK expense_id: UUID</text>
  <text x="110" y="940" class="field fk">FK vendor_id: UUID</text>
  <text x="110" y="960" class="field">category: VARCHAR</text>
  <text x="110" y="980" class="field">amount_php: DECIMAL</text>
  <text x="110" y="1000" class="field">currency: VARCHAR</text>
  <text x="110" y="1020" class="field">description: TEXT</text>
  <text x="110" y="1040" class="field">receipt_url: VARCHAR</text>
  <text x="110" y="1060" class="field">receipt_date: DATE</text>
  <text x="110" y="1080" class="field">approval_status: ENUM</text>
  <text x="110" y="1100" class="field">approved_at: TIMESTAMP</text>
  <text x="110" y="1120" class="field">reimbursement_date: DATE</text>
  <text x="110" y="1140" class="field">created_at: TIMESTAMP</text>

  <!-- Table: dispatch_routes -->
  <rect x="420" y="880" width="250" height="280" fill="#E3F2FD" stroke="#0D47A1" stroke-width="2" rx="3"/>
  <rect x="420" y="880" width="250" height="30" fill="#0D47A1" rx="3"/>
  <text x="545" y="902" class="table-header">DISPATCH_ROUTES</text>
  <text x="430" y="920" class="field pk">PK route_id: UUID</text>
  <text x="430" y="940" class="field fk">FK dispatch_id: UUID</text>
  <text x="430" y="960" class="field">waypoints: JSONB</text>
  <text x="430" y="980" class="field">total_distance_km: DECIMAL</text>
  <text x="430" y="1000" class="field">estimated_duration_minutes: INT</text>
  <text x="430" y="1020" class="field">actual_duration_minutes: INT</text>
  <text x="430" y="1040" class="field">optimization_score: DECIMAL</text>
  <text x="430" y="1060" class="field">osrm_provider: VARCHAR</text>
  <text x="430" y="1080" class="field">optimized_at: TIMESTAMP</text>
  <text x="430" y="1100" class="field">created_at: TIMESTAMP</text>
  <text x="430" y="1120" class="field">updated_at: TIMESTAMP</text>

  <!-- Legend -->
  <rect x="100" y="1250" width="1200" height="120" fill="#F5F5F5" stroke="#999" stroke-width="1" rx="3"/>
  <text x="110" y="1275" class="field" style="font-weight: bold; font-size: 14px;">LEGEND:</text>
  <rect x="120" y="1285" width="80" height="25" fill="#FFF9C4" stroke="#F57F17" stroke-width="1"/>
  <text x="130" y="1305" class="field" style="font-weight: bold;">PK = Primary Key</text>
  <rect x="380" y="1285" width="80" height="25" fill="#FFCCBC" stroke="#BF360C" stroke-width="1"/>
  <text x="390" y="1305" class="field" style="font-weight: bold;">FK = Foreign Key</text>
  <rect x="640" y="1285" width="80" height="25" fill="#C8E6C9" stroke="#1B5E20" stroke-width="1"/>
  <text x="650" y="1305" class="field" style="font-weight: bold;">UK = Unique Key</text>
  <text x="110" y="1335" class="field">10 Tables | 85+ Fields | Relationships & Constraints Defined</text>
</svg>'''
    return svg

if __name__ == '__main__':
    svg_content = create_erd_svg()
    with open('BCD_Siomai_ERD.svg', 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print('OK - BCD_Siomai_ERD.svg created')
