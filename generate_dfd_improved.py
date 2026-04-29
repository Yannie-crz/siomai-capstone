#!/usr/bin/env python3
"""
Generate CORRECTED DFD Level 1 for SIOMIACA - with larger text and better spacing
"""

import xml.etree.ElementTree as ET

def create_dfd_level1_improved():
    """Create improved DFD Level 1 with larger text and better layout"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'SIOMIACA DFD Level 1 - Corrected')
    diagram.set('id', 'SIOMIACA_DFD_L1')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '1600')
    mxGraphModel.set('dy', '2200')
    mxGraphModel.set('grid', '1')
    mxGraphModel.set('gridSize', '10')
    mxGraphModel.set('guides', '1')
    mxGraphModel.set('tooltips', '1')
    mxGraphModel.set('connect', '1')
    mxGraphModel.set('arrows', '1')
    mxGraphModel.set('fold', '1')
    mxGraphModel.set('page', '1')
    mxGraphModel.set('pageScale', '1')
    mxGraphModel.set('pageWidth', '1600')
    mxGraphModel.set('pageHeight', '2200')
    mxGraphModel.set('background', '#ffffff')

    root_node = ET.SubElement(mxGraphModel, 'root')
    mxCell_0 = ET.SubElement(root_node, 'mxCell')
    mxCell_0.set('id', '0')

    mxCell_1 = ET.SubElement(root_node, 'mxCell')
    mxCell_1.set('id', '1')
    mxCell_1.set('parent', '0')

    # Helper functions
    def add_cell(obj_id, value, style, x, y, width, height):
        cell = ET.SubElement(root_node, 'mxCell')
        cell.set('id', obj_id)
        cell.set('value', value)
        cell.set('style', style)
        cell.set('vertex', '1')
        cell.set('parent', '1')

        geometry = ET.SubElement(cell, 'mxGeometry')
        geometry.set('x', str(x))
        geometry.set('y', str(y))
        geometry.set('width', str(width))
        geometry.set('height', str(height))
        geometry.set('as', 'geometry')

    def add_connector(source_id, target_id, label, curve=True):
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)

        if curve:
            style = 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=12;strokeWidth=2;labelBackgroundColor=#ffffff'
        else:
            style = 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;fontSize=12;strokeWidth=2;labelBackgroundColor=#ffffff'

        edge.set('style', style)
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define styles with larger fonts
    title_style = 'fontSize=20;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;rounded=1;align=center;verticalAlign=middle'
    entity_style = 'fontSize=14;fontStyle=1;shape=rectangle;fillColor=#E8F4F8;strokeColor=#34495E;strokeWidth=2;rounded=0;align=center;verticalAlign=middle'
    process_style = 'fontSize=13;fontStyle=1;shape=ellipse;fillColor=#D4E6F1;strokeColor=#2874A6;strokeWidth=2;align=center;verticalAlign=middle'
    datastore_style = 'fontSize=13;fontStyle=1;fillColor=#FCE4D6;strokeColor=#D68910;strokeWidth=2;align=center;verticalAlign=middle'
    label_style = 'fontSize=12;align=center;verticalAlign=middle;fontColor=#555555'

    y_pos = 40

    # Title
    add_cell('title', 'SIOMIACA DFD Level 1 - System Data Flows\n(Corrected with all 5 processes & 6 data stores)',
             title_style, 100, y_pos, 1400, 70)
    y_pos += 100

    # ===== TOP ROW: EXTERNAL ENTITIES =====
    # Admin/Owner (top-left)
    add_cell('admin', 'ADMIN/OWNER', entity_style, 100, y_pos, 200, 100)

    # Vendor (top-right)
    add_cell('vendor', 'VENDOR', entity_style, 1300, y_pos, 200, 100)

    y_pos += 150

    # ===== MIDDLE ROW: PROCESSES (Left to Right) =====
    # P1: Authentication
    add_cell('p1', 'P1\nManage User\nAccess &\nAuthentication',
             process_style, 150, y_pos, 180, 140)

    # P2: Sales & Inventory
    add_cell('p2', 'P2\nProcess Sales &\nUpdate\nInventory',
             process_style, 500, y_pos, 180, 140)

    # P3: Dispatch & Routes
    add_cell('p3', 'P3\nManage\nDispatches &\nRoutes',
             process_style, 850, y_pos, 180, 140)

    # P4: Location Tracking
    add_cell('p4', 'P4\nReal-time\nLocation\nTracking',
             process_style, 1200, y_pos, 180, 140)

    y_pos += 200

    # ===== MIDDLE-BOTTOM ROW: DATA STORES =====
    # D1: User Profiles
    add_cell('d1', 'D1: User Profiles\n(Auth, RBAC, Roles)',
             datastore_style, 100, y_pos, 180, 120)

    # D2: Sales & Inventory
    add_cell('d2', 'D2: Sales &\nInventory Records\n(Transactions, Stock)',
             datastore_style, 350, y_pos, 180, 120)

    # D3: Suppliers
    add_cell('d3', 'D3: Supplier\nCatalog\n(Products, Pricing)',
             datastore_style, 600, y_pos, 180, 120)

    # D4: Dispatch Logs
    add_cell('d4', 'D4: Dispatch &\nCart Records\n(Load-outs, Items)',
             datastore_style, 850, y_pos, 180, 120)

    # D5: Location & Routes
    add_cell('d5', 'D5: Location History\n& Routes\n(GPS, Quadrants)',
             datastore_style, 1100, y_pos, 180, 120)

    # D6: Historical Logs
    add_cell('d6', 'D6: Historical Logs\n& Reports\n(Archives, KPIs)',
             datastore_style, 1350, y_pos, 180, 120)

    y_pos += 180

    # ===== P5: REPORTS & FORECASTING (Bottom) =====
    add_cell('p5', 'P5\nGenerate Reports\n& Forecasting',
             process_style, 500, y_pos, 200, 120)

    # ===== NOW ADD ALL THE DATA FLOWS =====

    # ===== FROM ADMIN =====
    add_connector('admin', 'p1', 'User Credentials')
    add_connector('admin', 'p2', 'Pricing & Product\nUpdates')
    add_connector('admin', 'p3', 'Dispatch\nApprovals')

    # ===== FROM VENDOR =====
    add_connector('vendor', 'p1', 'User Credentials')
    add_connector('vendor', 'p2', 'Sales Entries')
    add_connector('vendor', 'p4', 'GPS Location\nUpdates')

    # ===== P1 FLOWS =====
    add_connector('p1', 'd1', 'User Profile Details\n& Account Permissions')
    add_connector('p1', 'admin', 'Authentication Status')
    add_connector('p1', 'vendor', 'Authentication Status')

    # ===== P2 FLOWS =====
    add_connector('p2', 'd2', 'Sales Transactions\nInventory Changes')
    add_connector('p2', 'd3', 'Product Data\nRequests')
    add_connector('d2', 'p2', 'Current Stock\nReorder Info')
    add_connector('d3', 'p2', 'Product Catalog\nPricing')

    # P2 to Admin & Vendor
    add_connector('p2', 'admin', 'Real-time Sales\nAlerts & Low-Stock')
    add_connector('p2', 'vendor', 'Inventory\nNotifications')

    # ===== P3 FLOWS =====
    add_connector('p3', 'd4', 'Dispatch Lifecycle\nReconciliation Data')
    add_connector('p3', 'd5', 'Route Optimization\nRequests')
    add_connector('d4', 'p3', 'Dispatch Status\nUnreconciled Items')
    add_connector('d5', 'p3', 'Historical Routes\nQuadrant Data')

    # P3 to Admin & Vendor
    add_connector('p3', 'admin', 'Dispatch Status\nUpdates')
    add_connector('p3', 'vendor', 'Route Assignments\nLoad-out Details')

    # ===== P4 FLOWS =====
    add_connector('p4', 'd5', 'Location Updates\nQuadrant Assignment')
    add_connector('d5', 'p4', 'Historical Location\nCache')

    # P4 to Admin
    add_connector('p4', 'admin', 'Live Location Map\nVendor Tracking')

    # ===== P5 FLOWS =====
    # Get data from multiple data stores
    add_connector('d2', 'p5', 'Sales & Stock Data')
    add_connector('d4', 'p5', 'Dispatch Statistics')
    add_connector('d5', 'p5', 'Location History\nPerformance Data')
    add_connector('d6', 'p5', 'Historical Trends')

    # Send results to Admin
    add_connector('p5', 'd6', 'Reports & Forecasts')
    add_connector('p5', 'admin', 'Daily Summary\nForecasts & KPIs')

    # ===== BOTTOM LEGEND =====
    y_pos = 1950

    add_cell('legend_title', 'LEGEND & KEY COMPONENTS',
             'fontSize=14;fontStyle=1;fillColor=#ECF0F1;strokeColor=#34495E;strokeWidth=1;rounded=1;align=center;verticalAlign=middle',
             100, y_pos, 1400, 40)

    y_pos += 50

    # Legend items
    legend_items = [
        ('Processes (P1-P5)', process_style, 100, 'Ellipse', '5 core processes'),
        ('Data Stores (D1-D6)', datastore_style, 400, 'Rectangle', '6 data stores'),
        ('External Entities', entity_style, 700, 'Rectangle', 'Admin & Vendor'),
        ('Data Flows', 'edgeStyle=orthogonalEdgeStyle;rounded=1;strokeWidth=2;html=1;fontSize=11', 1000, 'Arrow', 'Labels on lines'),
    ]

    for i, (label, style, x, shape_type, description) in enumerate(legend_items):
        # Small box
        if shape_type == 'Ellipse':
            add_cell(f'leg_{i}', label, style, x, y_pos, 120, 50)
        else:
            add_cell(f'leg_{i}', label, style, x, y_pos, 120, 50)

        # Description
        add_cell(f'leg_desc_{i}', description, 'fontSize=10;fillColor=none;strokeColor=none;align=left',
                x + 130, y_pos + 5, 150, 40)

    # Additional notes
    y_pos += 80
    add_cell('notes',
             'KEY DATA RELATIONSHIPS:\n' +
             '• D1 (Profiles) ← P1 (Auth) ← D1 (Bidirectional: user management)\n' +
             '• D2 (Sales) ← P2 (Sales) ← D3 (Suppliers): vendor sales recorded with product data\n' +
             '• D4 (Dispatch) ← P3 (Routes) + D5 (Routes): dispatch management with route optimization\n' +
             '• D5 (Location) ← P4 (GPS): real-time vendor location tracking to quadrant grid\n' +
             '• D6 (Reports) ← P5 (Analytics): aggregates all sources for daily reports & forecasts',
             'fontSize=11;align=left;verticalAlign=top;fillColor=#FFF9E6;strokeColor=#D4A500;strokeWidth=1;rounded=1',
             100, y_pos, 1400, 100)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_dfd_level1_improved()

    with open('SIOMIACA_DFD_Level1_Improved.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] Improved DFD Level 1 created: SIOMIACA_DFD_Level1_Improved.drawio")
    print("    • Larger text (12-20pt)")
    print("    • Better spacing between elements")
    print("    • Improved layout with all components visible")
    print("    • Clear legend at bottom")
    print("    • All 5 processes, 6 data stores, 2 entities shown")
