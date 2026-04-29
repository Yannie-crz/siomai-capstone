#!/usr/bin/env python3
"""
Generate CLEAR & SIMPLE DFD Level 1 for BCD Siomai
Much larger text, better organized layout, easy to understand
"""

import xml.etree.ElementTree as ET

def create_clear_dfd_level1():
    """Create clear, simple DFD Level 1"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai DFD Level 1 - CLEAR')
    diagram.set('id', 'BCD_Siomai_DFD_Clear')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '1800')
    mxGraphModel.set('dy', '1800')
    mxGraphModel.set('grid', '1')
    mxGraphModel.set('gridSize', '10')
    mxGraphModel.set('guides', '1')
    mxGraphModel.set('tooltips', '1')
    mxGraphModel.set('connect', '1')
    mxGraphModel.set('arrows', '1')
    mxGraphModel.set('fold', '1')
    mxGraphModel.set('page', '1')
    mxGraphModel.set('pageScale', '1')
    mxGraphModel.set('pageWidth', '1800')
    mxGraphModel.set('pageHeight', '1800')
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

    def add_connector(source_id, target_id, label):
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=14;strokeWidth=2.5;labelBackgroundColor=#ffffff;fontColor=#000000')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define LARGER, CLEARER styles
    title_style = 'fontSize=24;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;rounded=0;align=center;verticalAlign=middle;strokeWidth=2'
    entity_style = 'fontSize=16;fontStyle=1;shape=rectangle;fillColor=#B3E5FC;strokeColor=#01579B;strokeWidth=3;rounded=0;align=center;verticalAlign=middle'
    process_style = 'fontSize=16;fontStyle=1;shape=ellipse;fillColor=#C8E6C9;strokeColor=#1B5E20;strokeWidth=3;align=center;verticalAlign=middle'
    datastore_style = 'fontSize=14;fontStyle=1;fillColor=#FFE0B2;strokeColor=#E65100;strokeWidth=3;rounded=0;align=center;verticalAlign=middle'

    y = 40

    # ===== TITLE =====
    add_cell('title', 'BCD Siomai - DFD Level 1 (Data Flow Diagram)',
             title_style, 200, y, 1400, 60)

    y = 130

    # ===== ROW 1: EXTERNAL ENTITIES =====
    add_cell('admin', 'ADMIN/OWNER',
             entity_style, 100, y, 250, 120)

    add_cell('vendor', 'VENDOR',
             entity_style, 1450, y, 250, 120)

    y = 300

    # ===== ROW 2: MAIN PROCESSES (5 circles) =====
    process_x_positions = [200, 500, 800, 1100, 1400]
    process_names = ['P1\nAUTH', 'P2\nSALES', 'P3\nDISPATCH', 'P4\nLOCATION', 'P5\nREPORTS']
    process_ids = ['p1', 'p2', 'p3', 'p4', 'p5']

    for i, (x, name, pid) in enumerate(zip(process_x_positions, process_names, process_ids)):
        add_cell(pid, name,
                process_style, x, y, 160, 160)

    y = 530

    # ===== ROW 3: DATA STORES (6 rectangles) =====
    store_x_positions = [100, 350, 600, 850, 1100, 1350]
    store_names = ['D1\nUSERS', 'D2\nSALES &\nINVENTORY', 'D3\nSUPPLIERS',
                   'D4\nDISPATCH', 'D5\nLOCATION &\nROUTES', 'D6\nREPORTS']
    store_ids = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6']

    for x, name, sid in zip(store_x_positions, store_names, store_ids):
        add_cell(sid, name,
                datastore_style, x, y, 150, 140)

    # ===== SIMPLIFIED DATA FLOWS =====

    # ADMIN flows
    add_connector('admin', 'p1', 'Credentials')
    add_connector('admin', 'p2', 'Updates')
    add_connector('admin', 'p3', 'Approvals')
    add_connector('p1', 'admin', 'Auth Status')
    add_connector('p2', 'admin', 'Alerts')
    add_connector('p3', 'admin', 'Status')
    add_connector('p5', 'admin', 'Reports')

    # VENDOR flows
    add_connector('vendor', 'p1', 'Credentials')
    add_connector('vendor', 'p2', 'Sales')
    add_connector('vendor', 'p4', 'Location')
    add_connector('p1', 'vendor', 'Auth Status')
    add_connector('p2', 'vendor', 'Notify')
    add_connector('p3', 'vendor', 'Route')
    add_connector('p4', 'vendor', 'Tracking')

    # P1 <-> D1 (Authentication)
    add_connector('p1', 'd1', 'Store')
    add_connector('d1', 'p1', 'Read')

    # P2 <-> D2, D3 (Sales)
    add_connector('p2', 'd2', 'Update')
    add_connector('d2', 'p2', 'Read')
    add_connector('p2', 'd3', 'Read')
    add_connector('d3', 'p2', 'Catalog')

    # P3 <-> D4, D5 (Dispatch)
    add_connector('p3', 'd4', 'Update')
    add_connector('d4', 'p3', 'Read')
    add_connector('p3', 'd5', 'Optimize')
    add_connector('d5', 'p3', 'Routes')

    # P4 <-> D5 (Location)
    add_connector('p4', 'd5', 'Update')
    add_connector('d5', 'p4', 'Read')

    # P5 <-> D2, D4, D5, D6 (Reports)
    add_connector('d2', 'p5', 'Sales Data')
    add_connector('d4', 'p5', 'Dispatch Data')
    add_connector('d5', 'p5', 'Location Data')
    add_connector('d6', 'p5', 'Trends')
    add_connector('p5', 'd6', 'Archive')

    # ===== LEGEND AT BOTTOM =====
    y = 750

    add_cell('legend_title', 'LEGEND',
             'fontSize=14;fontStyle=1;fillColor=#E0E0E0;strokeColor=#424242;strokeWidth=1;align=left',
             100, y, 1600, 40)

    y += 50

    # Legend boxes
    add_cell('leg_entity', 'EXTERNAL ENTITY\n(Users: Admin, Vendor)',
             entity_style, 100, y, 200, 80)

    add_cell('leg_process', 'PROCESS\n(System Operations)',
             process_style, 350, y, 200, 80)

    add_cell('leg_datastore', 'DATA STORE\n(Database Tables)',
             datastore_style, 600, y, 200, 80)

    add_cell('leg_note', 'Arrows = Data Flows\nLabels = Data Type\n(e.g., "Credentials", "Sales")',
             'fontSize=12;align=left;fillColor=#FFF9E6;strokeColor=#D4A500;strokeWidth=2;rounded=1',
             850, y, 400, 80)

    # ===== PROCESS DETAILS =====
    y_detail = 900

    add_cell('detail_header', 'PROCESS DESCRIPTIONS',
             'fontSize=14;fontStyle=1;fillColor=#E0E0E0;strokeColor=#424242;strokeWidth=1;align=left',
             100, y_detail, 1600, 40)

    y_detail += 50

    processes_detail = [
        ('P1 = User Authentication & RBAC Management', 100),
        ('P2 = Sales Recording & Inventory Updates', 400),
        ('P3 = Dispatch Approval & Route Optimization', 700),
        ('P4 = Real-time GPS Location Tracking', 1000),
        ('P5 = Generate Reports & Forecasting', 1300),
    ]

    for detail_text, x in processes_detail:
        add_cell(f'detail_{x}', detail_text,
                'fontSize=11;align=left;fillColor=#F0F4FF;strokeColor=#2874A6;strokeWidth=1;rounded=1',
                x, y_detail, 280, 60)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_clear_dfd_level1()

    with open('BCD_Siomai_DFD_Level1_CLEAR.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] CLEAR BCD Siomai DFD Level 1 created!")
    print("    File: BCD_Siomai_DFD_Level1_CLEAR.drawio")
    print("    • MUCH larger text (14-24pt)")
    print("    • Simple, organized layout")
    print("    • 5 Processes (green circles)")
    print("    • 6 Data Stores (orange rectangles)")
    print("    • 2 External Entities (blue rectangles)")
    print("    • Clear labeled data flows")
    print("    • Process descriptions included")
