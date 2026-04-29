#!/usr/bin/env python3
"""
Generate BCD Siomai DFD Level 1 with Professional Layout (similar style to reference)
Uses proper DFD shapes:
- Rectangles for External Entities
- Circles/Ovals for Processes
- Parallel lines/rectangles for Data Stores
- Clear labeled data flows
"""

import xml.etree.ElementTree as ET

def create_professional_dfd():
    """Create professional DFD Level 1"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai DFD Level 1 - Professional')
    diagram.set('id', 'BCD_Siomai_DFD_Pro')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '2000')
    mxGraphModel.set('dy', '1600')
    mxGraphModel.set('grid', '1')
    mxGraphModel.set('gridSize', '10')
    mxGraphModel.set('guides', '1')
    mxGraphModel.set('tooltips', '1')
    mxGraphModel.set('connect', '1')
    mxGraphModel.set('arrows', '1')
    mxGraphModel.set('fold', '1')
    mxGraphModel.set('page', '1')
    mxGraphModel.set('pageScale', '1')
    mxGraphModel.set('pageWidth', '2000')
    mxGraphModel.set('pageHeight', '1600')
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

    def add_connector(source_id, target_id, label, style_override=None):
        edge_style = style_override or 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=12;strokeWidth=2;fontColor=#000000;labelBackgroundColor=#ffffff'
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', edge_style)
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define Professional Styles
    admin_style = 'fontSize=16;fontStyle=1;shape=rectangle;fillColor=#B3E5FC;strokeColor=#01579B;strokeWidth=3;align=center;verticalAlign=middle;rounded=0'
    vendor_style = 'fontSize=16;fontStyle=1;shape=rectangle;fillColor=#FFE0B2;strokeColor=#E65100;strokeWidth=3;align=center;verticalAlign=middle;rounded=0'

    # Process oval style (actual circles)
    process_style = 'fontSize=14;fontStyle=1;shape=ellipse;fillColor=#C8E6C9;strokeColor=#1B5E20;strokeWidth=3;align=center;verticalAlign=middle'

    # Data store with double lines
    datastore_style = 'fontSize=13;fontStyle=1;shape=doubleRectangle;fillColor=#FFF9C4;strokeColor=#F57F17;strokeWidth=2.5;align=center;verticalAlign=middle'

    # ===== TITLE =====
    title_style = 'fontSize=20;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1'
    add_cell('title', 'BCD SIOMAI - DFD LEVEL 1 (Data Flow Diagram)',
             title_style, 200, 30, 1600, 50)

    # ===== EXTERNAL ENTITIES (Left & Right Sides) =====
    add_cell('admin', 'ADMIN/OWNER', admin_style, 50, 200, 200, 100)
    add_cell('vendor', 'VENDOR', vendor_style, 1750, 200, 200, 100)

    # ===== MAIN SYSTEM PROCESSES (Center - arranged like reference) =====

    # Process 1: Authentication (top center-left)
    add_cell('p1', 'P1\nUser Auth\n& RBAC', process_style, 400, 120, 140, 140)

    # Process 2: Sales & Inventory (upper middle)
    add_cell('p2', 'P2\nSales &\nInventory', process_style, 700, 120, 140, 140)

    # Process 3: Dispatch (middle center)
    add_cell('p3', 'P3\nDispatch &\nRoutes', process_style, 1000, 120, 140, 140)

    # Process 4: Location Tracking (lower right)
    add_cell('p4', 'P4\nLocation\nTracking', process_style, 1300, 120, 140, 140)

    # Process 5: Reports (bottom center)
    add_cell('p5', 'P5\nReports &\nForecasting', process_style, 850, 500, 140, 140)

    # ===== DATA STORES (Bottom - using double rectangle) =====

    add_cell('d1', 'D1\nUser Profiles', datastore_style, 100, 700, 160, 100)
    add_cell('d2', 'D2\nSales & Inventory', datastore_style, 350, 700, 160, 100)
    add_cell('d3', 'D3\nSuppliers', datastore_style, 600, 700, 160, 100)
    add_cell('d4', 'D4\nDispatch Logs', datastore_style, 850, 700, 160, 100)
    add_cell('d5', 'D5\nLocation & Routes', datastore_style, 1100, 700, 160, 100)
    add_cell('d6', 'D6\nHistorical Logs', datastore_style, 1350, 700, 160, 100)

    # ===== DATA FLOWS =====

    # ADMIN flows
    add_connector('admin', 'p1', 'Credentials, Setup')
    add_connector('admin', 'p2', 'Price Updates')
    add_connector('admin', 'p3', 'Dispatch Approvals')
    add_connector('admin', 'p5', 'Request Reports')

    add_connector('p1', 'admin', 'Auth Status')
    add_connector('p2', 'admin', 'Low-Stock Alerts')
    add_connector('p3', 'admin', 'Dispatch Status')
    add_connector('p5', 'admin', 'Reports, Forecasts')

    # VENDOR flows
    add_connector('vendor', 'p1', 'Login')
    add_connector('vendor', 'p2', 'Sales Entries')
    add_connector('vendor', 'p3', 'Dispatch Updates')
    add_connector('vendor', 'p4', 'GPS Coordinates')

    add_connector('p1', 'vendor', 'Auth Token')
    add_connector('p2', 'vendor', 'Confirmations')
    add_connector('p3', 'vendor', 'Route Details')
    add_connector('p4', 'vendor', 'Tracking Status')

    # ===== PROCESS <-> DATA STORE FLOWS =====

    # P1 <-> D1
    add_connector('p1', 'd1', 'Validate User')
    add_connector('d1', 'p1', 'User Data')

    # P2 <-> D2, D3
    add_connector('p2', 'd2', 'Update Stock, Sales')
    add_connector('d2', 'p2', 'Current Inventory')
    add_connector('p2', 'd3', 'Get Suppliers')
    add_connector('d3', 'p2', 'Supplier Catalog')

    # P3 <-> D4, D5
    add_connector('p3', 'd4', 'Create/Update Dispatch')
    add_connector('d4', 'p3', 'Dispatch Details')
    add_connector('p3', 'd5', 'Optimize Routes')
    add_connector('d5', 'p3', 'Route Data')

    # P4 <-> D5
    add_connector('p4', 'd5', 'Store Location')
    add_connector('d5', 'p4', 'Location History')

    # P5 <-> D2, D4, D5, D6
    add_connector('d2', 'p5', 'Sales Data')
    add_connector('d4', 'p5', 'Dispatch Data')
    add_connector('d5', 'p5', 'Location Data')
    add_connector('d6', 'p5', 'Historical Data')
    add_connector('p5', 'd6', 'Archive Reports')

    # ===== PROCESS INTERCONNECTIONS =====
    add_connector('p2', 'p5', 'Trigger Forecast')
    add_connector('p3', 'p4', 'Route Created')
    add_connector('p4', 'p5', 'Location Events')

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_professional_dfd()

    with open('BCD_Siomai_DFD_Level1_Professional.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] Professional BCD Siomai DFD Level 1 created!")
    print("    File: BCD_Siomai_DFD_Level1_Professional.drawio")
    print("\n=== SHAPES USED ===")
    print("    ✓ Rectangles = External Entities (Admin, Vendor)")
    print("    ✓ Ovals/Circles = Processes (P1-P5)")
    print("    ✓ Double Rectangles = Data Stores (D1-D6)")
    print("    ✓ Labeled Arrows = Data Flows")
    print("\n=== LAYOUT ===")
    print("    • Admin on LEFT side")
    print("    • Vendor on RIGHT side")
    print("    • 5 Processes in MIDDLE area")
    print("    • 6 Data Stores at BOTTOM")
    print("    • Clear labeled data flows between all components")
