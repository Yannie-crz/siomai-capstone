#!/usr/bin/env python3
"""
Generate a comprehensive DFD Level 1 diagram for SIOMIACA system using draw.io XML format
This creates a professional layout similar to the reference image provided
"""

import xml.etree.ElementTree as ET
from xml.dom import minidom

def create_dfd_diagram():
    """Create a DFD Level 1 diagram in draw.io XML format"""

    # Create root mxfile element
    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')
    root.set('etag', 'SIOMIACA_DFD_L1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'SIOMIACA DFD Level 1')
    diagram.set('id', 'SIOMIACA_DFD_L1')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '1200')
    mxGraphModel.set('dy', '800')
    mxGraphModel.set('grid', '1')
    mxGraphModel.set('gridSize', '10')
    mxGraphModel.set('guides', '1')
    mxGraphModel.set('tooltips', '1')
    mxGraphModel.set('connect', '1')
    mxGraphModel.set('arrows', '1')
    mxGraphModel.set('fold', '1')
    mxGraphModel.set('page', '1')
    mxGraphModel.set('pageScale', '1')
    mxGraphModel.set('pageWidth', '1200')
    mxGraphModel.set('pageHeight', '900')
    mxGraphModel.set('background', '#ffffff')
    mxGraphModel.set('math', '0')
    mxGraphModel.set('shadow', '0')

    root_node = ET.SubElement(mxGraphModel, 'root')
    mxCell_0 = ET.SubElement(root_node, 'mxCell')
    mxCell_0.set('id', '0')

    mxCell_1 = ET.SubElement(root_node, 'mxCell')
    mxCell_1.set('id', '1')
    mxCell_1.set('parent', '0')

    # Helper function to add cells
    def add_cell(parent, obj_id, value, style, x, y, width, height):
        cell = ET.SubElement(parent, 'mxCell')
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

        return cell

    def add_connector(parent, source_id, target_id, label, style=''):
        edge = ET.SubElement(parent, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', f'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;{style}')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

        label_elem = ET.SubElement(geometry, 'mxPoint')
        label_elem.set('as', 'sourcePoint')

        label_elem2 = ET.SubElement(geometry, 'mxPoint')
        label_elem2.set('as', 'targetPoint')

    # Define styles
    external_entity_style = 'rounded=0;whiteSpace=wrap;html=1;fillColor=#E1D5E7;strokeColor=#9673A6;strokeWidth=2;fontSize=11;fontStyle=1'
    process_style = 'ellipse;whiteSpace=wrap;html=1;fillColor=#D4E6F1;strokeColor=#3498DB;strokeWidth=2;fontSize=11;fontStyle=1'
    datastore_style = 'shape=rectangle;whiteSpace=wrap;html=1;fillColor=#FCE4D6;strokeColor=#D68910;strokeWidth=2;fontSize=10;fontStyle=0'
    connector_style = 'fontSize=9;fontColor=#333333'

    # =====================
    # EXTERNAL ENTITIES (Left side)
    # =====================

    # Admin/Owner (Top Left)
    add_cell(root_node, 'admin1', 'Owner/Admin', external_entity_style, 20, 50, 120, 60)

    # Vendor (Top Right)
    add_cell(root_node, 'vendor1', 'Vendor', external_entity_style, 1050, 50, 120, 60)

    # Admin/Owner (Bottom left) - for reporting feedback
    add_cell(root_node, 'admin2', 'Owner/Admin', external_entity_style, 20, 750, 120, 60)

    # =====================
    # PROCESSES (Center - Large oval shapes)
    # =====================

    # P1: User Authentication (Top Center)
    add_cell(root_node, 'p1', 'P1: Manage User\nAccess &\nAuthentication', process_style, 450, 40, 150, 90)

    # P2: Sales & Inventory (Upper Middle)
    add_cell(root_node, 'p2', 'P2: Process Sales &\nUpdate Inventory', process_style, 450, 180, 150, 90)

    # P3: Dispatch & Routes (Middle)
    add_cell(root_node, 'p3', 'P3: Manage Dispatches\n& Locations', process_style, 450, 320, 150, 90)

    # P4: Location Tracking (Lower Middle)
    add_cell(root_node, 'p4', 'P4: Real-time Location\nTracking & Quadrant\nGrid Monitoring', process_style, 450, 470, 150, 100)

    # P5: Reports & Forecasting (Bottom Center)
    add_cell(root_node, 'p5', 'P5: Generate Reports\n& Forecasting', process_style, 450, 640, 150, 90)

    # =====================
    # DATA STORES (Right side)
    # =====================

    # D1: User Profiles
    add_cell(root_node, 'd1', 'D1: User\nProfiles', datastore_style, 750, 60, 100, 70)

    # D2: Sales & Inventory Records
    add_cell(root_node, 'd2', 'D2: Sales &\nInventory\nRecords', datastore_style, 750, 190, 100, 80)

    # D3: Supplier Catalog
    add_cell(root_node, 'd3', 'D3: Supplier\nCatalog', datastore_style, 900, 190, 100, 80)

    # D4: Dispatch Logs & Routes
    add_cell(root_node, 'd4', 'D4: Dispatch\nLogs & Routes', datastore_style, 750, 350, 100, 80)

    # D5: Location History
    add_cell(root_node, 'd5', 'D5: Location\nHistory', datastore_style, 900, 350, 100, 80)

    # D6: Quadrant Cache
    add_cell(root_node, 'd6', 'D6: Quadrant\nCache', datastore_style, 750, 510, 100, 80)

    # =====================
    # CONNECTORS - Authentication Flow (P1)
    # =====================

    # Admin to P1
    add_connector(root_node, 'admin1', 'p1', 'User Credentials\nUser Setup')

    # Vendor to P1
    add_connector(root_node, 'vendor1', 'p1', 'User Credentials')

    # P1 to D1
    add_connector(root_node, 'p1', 'd1', 'User Profile\nDetails')

    # P1 to Admin (auth status)
    add_connector(root_node, 'p1', 'admin1', 'Authentication\nStatus')

    # P1 to Vendor (auth status)
    add_connector(root_node, 'p1', 'vendor1', 'Authentication\nStatus')

    # =====================
    # CONNECTORS - Sales Flow (P2)
    # =====================

    # Admin to P2
    add_connector(root_node, 'admin1', 'p2', 'Pricing & Product\nUpdates')

    # Vendor to P2
    add_connector(root_node, 'vendor1', 'p2', 'Sales Entries')

    # P2 to D2
    add_connector(root_node, 'p2', 'd2', 'Calculated Total\nDeducted Items')

    # P2 to D3
    add_connector(root_node, 'p2', 'd3', 'Product/Category\nData')

    # P2 to Admin (alerts)
    add_connector(root_node, 'p2', 'admin1', 'Inventory\nNotifications')

    # =====================
    # CONNECTORS - Dispatch Flow (P3)
    # =====================

    # Admin to P3
    add_connector(root_node, 'admin1', 'p3', 'Dispatch\nApprovals')

    # Vendor to P3
    add_connector(root_node, 'vendor1', 'p3', 'Dispatch Lifecycle\nUpdates')

    # P3 to D2
    add_connector(root_node, 'p3', 'd2', 'Load-out\nAllocation')

    # P3 to D4
    add_connector(root_node, 'p3', 'd4', 'Dispatch Records\nReconciliation')

    # P3 to D5
    add_connector(root_node, 'p3', 'd5', 'Route Data')

    # =====================
    # CONNECTORS - Location Flow (P4)
    # =====================

    # Vendor to P4
    add_connector(root_node, 'vendor1', 'p4', 'Location Updates\n(GPS)')

    # P4 to D5
    add_connector(root_node, 'p4', 'd5', 'Location History\nLog Coordinates')

    # P4 to D6
    add_connector(root_node, 'p4', 'd6', 'Quadrant\nAssignment')

    # P4 to Admin
    add_connector(root_node, 'admin1', 'p4', 'Live Location\nMonitoring')

    # =====================
    # CONNECTORS - Reporting Flow (P5)
    # =====================

    # P5 aggregates from data stores
    add_connector(root_node, 'd2', 'p5', 'Revenue Data\nItemized Sales\nCurrent Stock Levels')

    add_connector(root_node, 'd4', 'p5', 'Shift Times\nLocation History')

    add_connector(root_node, 'd5', 'p5', 'Location Data')

    # P5 to Admin
    add_connector(root_node, 'p5', 'admin2', 'Daily Summaries\nDeployment History\nForecasting &\nStatus Summaries')

    # =====================
    # CONNECTORS - P2 & P3 feedback
    # =====================

    # P2 to P3
    add_connector(root_node, 'p2', 'p3', 'Sold Items Data')

    # P4 to P3
    add_connector(root_node, 'p4', 'p3', 'Location Updates')

    # =====================
    # CONNECTORS - P3 to P4
    # =====================

    # P3 Dispatch to P4 Location
    add_connector(root_node, 'p3', 'p4', 'Dispatch\nAssignments')

    # Pretty print the XML
    xml_str = minidom.parseString(ET.tostring(root)).toprettyxml(indent="  ")

    # Remove the XML declaration and extra blank lines
    xml_str = '\n'.join([line for line in xml_str.split('\n') if line.strip()])

    return xml_str

if __name__ == '__main__':
    dfd_xml = create_dfd_diagram()

    # Write to file
    with open('SIOMIACA_DFD_Level1.drawio', 'w', encoding='utf-8') as f:
        f.write(dfd_xml)

    print("[OK] DFD Level 1 diagram created: SIOMIACA_DFD_Level1.drawio")
    print("   Open this file in draw.io to view and export to PNG/JPEG")
