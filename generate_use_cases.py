#!/usr/bin/env python3
"""
Generate BCD Siomai Use Case Diagram in Draw.io format
Shows all system actors and use cases/scenarios
"""

import xml.etree.ElementTree as ET

def create_use_case_diagram():
    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai Use Cases')
    diagram.set('id', 'BCD_Siomai_UseCases')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '2200')
    mxGraphModel.set('dy', '1600')
    mxGraphModel.set('grid', '1')
    mxGraphModel.set('gridSize', '10')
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

    def add_connector(source_id, target_id, label, style_type='association'):
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)

        if style_type == 'association':
            edge_style = 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontColor=#000000;labelBackgroundColor=#ffffff'
        elif style_type == 'include':
            edge_style = 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;fontSize=9;fontColor=#FF0000;dashed=1;labelBackgroundColor=#ffffff;endArrow=open'
        elif style_type == 'extend':
            edge_style = 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;fontSize=9;fontColor=#0000FF;dashed=1;labelBackgroundColor=#ffffff;endArrow=open'

        edge.set('style', edge_style)
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)
        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    title_style = 'fontSize=18;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1'
    system_style = 'fontSize=13;shape=rectangle;fillColor=#E3F2FD;strokeColor=#0D47A1;strokeWidth=3;align=center;verticalAlign=middle;dashed=0;dashPattern=0'
    actor_style = 'fontSize=12;fontStyle=1;shape=actor;fillColor=#B3E5FC;strokeColor=#01579B;strokeWidth=2.5;align=center'
    usecase_style = 'fontSize=11;shape=ellipse;fillColor=#C8E6C9;strokeColor=#1B5E20;strokeWidth=2;align=center;verticalAlign=middle'

    # Title
    add_cell('title', 'BCD SIOMAI - USE CASE DIAGRAM', title_style, 300, 20, 1600, 50)

    # System boundary rectangle
    add_cell('system_boundary', 'BCD SIOMAI SYSTEM',
            system_style, 400, 100, 1400, 1350)

    # Actors (outside system)
    add_cell('admin_actor', 'ADMIN/OWNER',
            actor_style, 150, 300, 150, 120)

    add_cell('vendor_actor', 'VENDOR',
            actor_style, 1850, 300, 150, 120)

    # Use Cases for Admin
    admin_usecases = [
        ('UC1', 'View Dashboard', 150, 200),
        ('UC2', 'Manage Users', 150, 280),
        ('UC3', 'Review Inventory', 150, 360),
        ('UC4', 'Approve Dispatch', 150, 440),
        ('UC5', 'Reconcile Orders', 150, 520),
        ('UC6', 'View Reports', 150, 600),
        ('UC7', 'Manage Suppliers', 150, 680),
        ('UC8', 'Monitor Locations', 150, 760),
    ]

    for i, (uc_id, uc_name, x_offset, y_pos) in enumerate(admin_usecases):
        add_cell(uc_id, uc_name, usecase_style, 500 + x_offset, y_pos, 180, 60)
        add_connector('admin_actor', uc_id, '', 'association')

    # Use Cases for Vendor
    vendor_usecases = [
        ('UC9', 'Login', 100, 200),
        ('UC10', 'View Dashboard', 100, 280),
        ('UC11', 'Record Sales', 100, 360),
        ('UC12', 'Stream GPS', 100, 440),
        ('UC13', 'Accept Dispatch', 100, 520),
        ('UC14', 'Return Items', 100, 600),
        ('UC15', 'Track Route', 100, 680),
        ('UC16', 'Request Support', 100, 760),
    ]

    for i, (uc_id, uc_name, x_offset, y_pos) in enumerate(vendor_usecases):
        add_cell(uc_id, uc_name, usecase_style, 1200 + x_offset, y_pos, 180, 60)
        add_connector('vendor_actor', uc_id, '', 'association')

    # Core System Use Cases (center)
    core_usecases = [
        ('UC_AUTH', 'Authenticate User', 700, 120),
        ('UC_INV', 'Update Inventory', 900, 120),
        ('UC_DISP', 'Process Dispatch', 1100, 120),
        ('UC_LOC', 'Track Location', 700, 230),
        ('UC_SALES', 'Record Sale', 900, 230),
        ('UC_RECON', 'Reconcile', 1100, 230),
        ('UC_REPORT', 'Generate Report', 700, 340),
        ('UC_ALERT', 'Send Alert', 900, 340),
    ]

    for uc_id, uc_name, x_pos, y_pos in core_usecases:
        add_cell(uc_id, uc_name, usecase_style, x_pos, y_pos, 160, 60)

    # Include relationships (core system logic)
    add_connector('UC1', 'UC_AUTH', 'include', 'include')
    add_connector('UC1', 'UC_INV', 'include', 'include')
    add_connector('UC1', 'UC_SALES', 'include', 'include')

    add_connector('UC4', 'UC_DISP', 'include', 'include')
    add_connector('UC3', 'UC_INV', 'include', 'include')

    add_connector('UC5', 'UC_RECON', 'include', 'include')
    add_connector('UC6', 'UC_REPORT', 'include', 'include')

    add_connector('UC8', 'UC_LOC', 'include', 'include')

    add_connector('UC11', 'UC_SALES', 'include', 'include')
    add_connector('UC12', 'UC_LOC', 'include', 'include')

    add_connector('UC14', 'UC_RECON', 'include', 'include')

    # Extend relationships (optional features)
    add_connector('UC10', 'UC_ALERT', 'extends', 'extend')
    add_connector('UC15', 'UC_DISP', 'extends', 'extend')

    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_use_case_diagram()
    with open('BCD_Siomai_UseCases.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)
    print('OK - BCD_Siomai_UseCases.drawio created')
