#!/usr/bin/env python3
"""
Generate BCD Siomai DFD Level 1 - Professional Grayscale (No Colors)
Clean, minimal, professional monochrome style
"""

import xml.etree.ElementTree as ET

def create_dfd_grayscale():
    """Create DFD Level 1 with grayscale/monochrome style"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai DFD Level 1 - Grayscale')
    diagram.set('id', 'BCD_Siomai_DFD_Gray')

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

    def add_connector(source_id, target_id, label):
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=11;strokeWidth=2;fontColor=#000000;labelBackgroundColor=#ffffff;strokeColor=#333333')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define Grayscale Styles (No Colors)
    title_style = 'fontSize=18;fontStyle=1;fillColor=#404040;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1;strokeColor=#000000;strokeWidth=2'
    entity_style = 'fontSize=14;fontStyle=1;shape=rectangle;fillColor=#f0f0f0;strokeColor=#333333;strokeWidth=2.5;align=center;verticalAlign=middle;rounded=0'
    process_style = 'fontSize=14;fontStyle=1;shape=ellipse;fillColor=#ffffff;strokeColor=#333333;strokeWidth=2.5;align=center;verticalAlign=middle'
    datastore_style = 'fontSize=13;fontStyle=1;shape=doubleRectangle;fillColor=#e8e8e8;strokeColor=#000000;strokeWidth=2.5;align=center;verticalAlign=middle'

    y = 30

    # ===== TITLE =====
    add_cell('title', 'BCD SIOMAI - DFD LEVEL 1',
             title_style, 200, y, 1600, 50)

    # ===== EXTERNAL ENTITIES (Left & Right) =====
    add_cell('admin', 'ADMIN\nOWNER', entity_style, 50, 200, 180, 100)
    add_cell('vendor', 'VENDOR', entity_style, 1770, 200, 180, 100)

    # ===== MAIN PROCESSES (Center - arranged horizontally) =====
    add_cell('p1', 'P1\nAuthentication', process_style, 350, 120, 130, 130)
    add_cell('p2', 'P2\nSales &\nInventory', process_style, 650, 120, 130, 130)
    add_cell('p3', 'P3\nDispatch &\nRoutes', process_style, 950, 120, 130, 130)
    add_cell('p4', 'P4\nLocation\nTracking', process_style, 1250, 120, 130, 130)
    add_cell('p5', 'P5\nReports &\nForecasting', process_style, 850, 420, 130, 130)

    # ===== DATA STORES (Bottom - double rectangles) =====
    add_cell('d1', 'D1\nUsers', datastore_style, 100, 700, 140, 90)
    add_cell('d2', 'D2\nSales &\nInventory', datastore_style, 350, 700, 140, 90)
    add_cell('d3', 'D3\nSuppliers', datastore_style, 600, 700, 140, 90)
    add_cell('d4', 'D4\nDispatch Logs', datastore_style, 850, 700, 140, 90)
    add_cell('d5', 'D5\nLocation &\nRoutes', datastore_style, 1100, 700, 140, 90)
    add_cell('d6', 'D6\nHistorical Logs', datastore_style, 1350, 700, 140, 90)

    # ===== DATA FLOWS =====

    # ADMIN flows
    add_connector('admin', 'p1', 'Credentials')
    add_connector('admin', 'p2', 'Updates')
    add_connector('admin', 'p3', 'Approvals')
    add_connector('p1', 'admin', 'Status')
    add_connector('p2', 'admin', 'Alerts')
    add_connector('p3', 'admin', 'Status')
    add_connector('p5', 'admin', 'Reports')

    # VENDOR flows
    add_connector('vendor', 'p1', 'Login')
    add_connector('vendor', 'p2', 'Sales')
    add_connector('vendor', 'p3', 'Updates')
    add_connector('vendor', 'p4', 'GPS Data')
    add_connector('p1', 'vendor', 'Token')
    add_connector('p2', 'vendor', 'Notify')
    add_connector('p3', 'vendor', 'Routes')
    add_connector('p4', 'vendor', 'Status')

    # Process <-> Data Store flows
    add_connector('p1', 'd1', 'Validate')
    add_connector('d1', 'p1', 'Read')

    add_connector('p2', 'd2', 'Update')
    add_connector('d2', 'p2', 'Read')
    add_connector('p2', 'd3', 'Read')

    add_connector('p3', 'd4', 'Store')
    add_connector('d4', 'p3', 'Read')
    add_connector('p3', 'd5', 'Optimize')
    add_connector('d5', 'p3', 'Routes')

    add_connector('p4', 'd5', 'Store')
    add_connector('d5', 'p4', 'Read')

    add_connector('d2', 'p5', 'Data')
    add_connector('d4', 'p5', 'Data')
    add_connector('d5', 'p5', 'Data')
    add_connector('d6', 'p5', 'Data')
    add_connector('p5', 'd6', 'Archive')

    # Process interconnections
    add_connector('p2', 'p5', 'Trigger')
    add_connector('p3', 'p4', 'Route')
    add_connector('p4', 'p5', 'Events')

    # ===== LEGEND =====
    y = 850

    add_cell('legend_title', 'LEGEND',
             'fontSize=12;fontStyle=1;fillColor=#d0d0d0;strokeColor=#333333;strokeWidth=1;align=left;rounded=1',
             50, y, 1700, 30)

    y += 45

    leg_entities = [
        ('Entity', entity_style, 100),
        ('Process', process_style, 350),
        ('Data Store', datastore_style, 600),
    ]

    for name, style, x in leg_entities:
        add_cell(f'leg_{name}', name, style, x, y, 140, 70)

    add_cell('leg_desc', 'Arrows indicate data flows | Labels show data type',
             'fontSize=11;align=left;fillColor=none;strokeColor=none;fontColor=#000000',
             850, y+10, 600, 50)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_dfd_grayscale()

    with open('BCD_Siomai_DFD_Level1_Grayscale.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] Grayscale BCD Siomai DFD Level 1 created!")
    print("    File: BCD_Siomai_DFD_Level1_Grayscale.drawio")
    print("    Style: Professional grayscale (no colors)")
