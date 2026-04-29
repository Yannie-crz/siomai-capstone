#!/usr/bin/env python3
"""
Generate BCD Siomai Operational Framework - Grayscale
Professional monochrome infrastructure diagram
"""

import xml.etree.ElementTree as ET

def create_operational_framework_grayscale():
    """Create operational framework with grayscale styling"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai - Operational Framework')
    diagram.set('id', 'BCD_Siomai_OP_Gray')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '2000')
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
    mxGraphModel.set('pageWidth', '2000')
    mxGraphModel.set('pageHeight', '1800')
    mxGraphModel.set('background', '#ffffff')

    root_node = ET.SubElement(mxGraphModel, 'root')
    mxCell_0 = ET.SubElement(root_node, 'mxCell')
    mxCell_0.set('id', '0')

    mxCell_1 = ET.SubElement(root_node, 'mxCell')
    mxCell_1.set('id', '1')
    mxCell_1.set('parent', '0')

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
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;strokeWidth=2;fontColor=#000000;labelBackgroundColor=#ffffff;strokeColor=#333333')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define Grayscale Styles
    title_style = 'fontSize=16;fontStyle=1;fillColor=#404040;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1;strokeColor=#000000;strokeWidth=2'
    db_style = 'fontSize=12;fontStyle=1;shape=cylinder;fillColor=#f0f0f0;strokeColor=#000000;strokeWidth=2.5;align=center;verticalAlign=bottom;spacingTop=-10'
    system_style = 'fontSize=12;fontStyle=1;shape=rectangle;fillColor=#e8e8e8;strokeColor=#333333;strokeWidth=2.5;align=center;verticalAlign=middle;rounded=1'
    user_style = 'fontSize=11;fontStyle=1;shape=rectangle;fillColor=#f5f5f5;strokeColor=#333333;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'
    external_style = 'fontSize=10;fontStyle=1;shape=rectangle;fillColor=#ffffff;strokeColor=#333333;strokeWidth=1.5;align=center;verticalAlign=middle;rounded=1;dashed=1'
    network_style = 'fontSize=10;fontStyle=1;shape=rectangle;fillColor=#f0f0f0;strokeColor=#000000;strokeWidth=2;align=center;verticalAlign=middle;dashed=1;rounded=1'

    y = 30

    # ===== TITLE =====
    add_cell('title', 'BCD SIOMAI - OPERATIONAL FRAMEWORK',
             title_style, 300, y, 1400, 50)

    # ===== TOP: DATABASE =====
    add_cell('supabase', 'SUPABASE\nPOSTGRESQL', db_style, 850, 130, 200, 180)

    # ===== MIDDLE SECTION =====
    add_cell('admin', 'ADMIN\nWeb Dashboard', user_style, 100, 400, 180, 100)
    add_cell('web_system', 'BCD SIOMAI\nWeb-Based System', system_style, 700, 330, 280, 160)
    add_cell('vendor', 'VENDOR\nMobile App', user_style, 1720, 400, 180, 100)

    # ===== DEVICES & OUTPUT =====
    add_cell('printer', 'PRINTER\nReports', external_style, 150, 650, 120, 90)
    add_cell('gps', 'MOBILE\nGPS', external_style, 1730, 650, 120, 90)

    # ===== NETWORK LAYER =====
    add_cell('network', 'NETWORK\nSocket.io WebSocket', network_style, 400, 950, 800, 70)

    # ===== EXTERNAL SYSTEMS =====
    add_cell('osrm', 'OSRM\nRouter', external_style, 200, 1200, 150, 80)
    add_cell('redis', 'REDIS\nCache', external_style, 600, 1200, 150, 80)
    add_cell('email', 'EMAIL\nService', external_style, 1000, 1200, 150, 80)
    add_cell('maps', 'LEAFLET\nMaps', external_style, 1400, 1200, 150, 80)

    # ===== DATA FLOWS =====

    # Users to System
    add_connector('admin', 'web_system', 'Approvals')
    add_connector('web_system', 'admin', 'Dashboard')

    add_connector('vendor', 'web_system', 'Sales, GPS')
    add_connector('web_system', 'vendor', 'Routes')

    # System to Database
    add_connector('web_system', 'supabase', 'Read/Write')
    add_connector('supabase', 'web_system', 'Query')

    # System to Output
    add_connector('web_system', 'printer', 'Reports')
    add_connector('web_system', 'gps', 'Location')

    # System to Network
    add_connector('web_system', 'network', 'WebSocket')
    add_connector('network', 'web_system', 'Events')

    # System to External
    add_connector('web_system', 'osrm', 'Request')
    add_connector('osrm', 'web_system', 'Routes')

    add_connector('web_system', 'redis', 'Cache')
    add_connector('redis', 'web_system', 'Data')

    add_connector('web_system', 'email', 'Send')
    add_connector('web_system', 'maps', 'Update')

    # Users to Network
    add_connector('admin', 'network', '')
    add_connector('vendor', 'network', '')

    # ===== KEY WORKFLOWS (Right legend) =====
    y = 750

    add_cell('workflow_title', 'KEY WORKFLOWS',
             'fontSize=11;fontStyle=1;fillColor=#d0d0d0;strokeColor=#333333;strokeWidth=1;align=left;rounded=1',
             1450, y, 350, 25)

    y += 35

    workflows = [
        '1. Admin Login -> Dashboard',
        '2. Vendor Sales -> Stock',
        '3. Approval -> Route Optimize',
        '4. GPS Stream -> Admin Map',
        '5. Return -> Auto Reconcile',
        '6. Forecast -> Email Report',
    ]

    for i, workflow in enumerate(workflows):
        add_cell(f'workflow_{i}', workflow,
                'fontSize=9;align=left;fillColor=#ffffff;strokeColor=#999999;strokeWidth=0.5;rounded=0',
                1450, y, 350, 28)
        y += 30

    # ===== FOOTER =====
    y = 1520

    add_cell('footer', 'System Components: 5 Processes | 6 Data Stores | 2 External Entities | 4 External Systems',
             'fontSize=9;align=center;fillColor=none;strokeColor=none;fontColor=#666666;rounded=0',
             100, y, 1700, 30)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_operational_framework_grayscale()

    with open('BCD_Siomai_Operational_Framework_Grayscale.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] Grayscale BCD Siomai Operational Framework created!")
    print("    File: BCD_Siomai_Operational_Framework_Grayscale.drawio")
    print("    Style: Professional grayscale (no colors)")
