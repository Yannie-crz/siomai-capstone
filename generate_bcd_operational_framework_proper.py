#!/usr/bin/env python3
"""
Generate BCD Siomai Operational Framework in proper format
Shows system architecture with components, users, and infrastructure
"""

import xml.etree.ElementTree as ET

def create_operational_framework_proper():
    """Create proper operational framework diagram"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai Operational Framework')
    diagram.set('id', 'BCD_Siomai_OP_Framework_Proper')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '1600')
    mxGraphModel.set('dy', '1400')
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
    mxGraphModel.set('pageHeight', '1400')
    mxGraphModel.set('background', '#f5f5f5')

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
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=11;strokeWidth=2;labelBackgroundColor=#ffffff')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define styles
    title_style = 'fontSize=18;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;rounded=1;align=center;verticalAlign=middle'
    database_style = 'shape=cylinder;fontSize=13;fontStyle=1;fillColor=#FCE4D6;strokeColor=#D68910;strokeWidth=2;align=center;verticalAlign=middle'
    system_style = 'fontSize=13;fontStyle=1;rounded=1;fillColor=#D4E6F1;strokeColor=#2874A6;strokeWidth=2.5;align=center;verticalAlign=middle'
    user_style = 'shape=umlActor;fontSize=12;fontStyle=1;fillColor=#E8F4F8;strokeColor=#3498DB;strokeWidth=2;align=center'
    device_style = 'fontSize=11;fontStyle=1;fillColor=#FFE8E8;strokeColor=#E74C3C;strokeWidth=2;rounded=1;align=center;verticalAlign=middle'
    infrastructure_style = 'fontSize=11;fontStyle=1;fillColor=#E8DAEF;strokeColor=#8E44AD;strokeWidth=2;rounded=1;align=center;verticalAlign=middle'
    network_style = 'fontSize=11;fontStyle=1;fillColor=#D5F4E6;strokeColor=#27AE60;strokeWidth=2;rounded=1;align=center;verticalAlign=middle'

    y_pos = 30

    # Title
    add_cell('title', 'BCD Siomai Operational Framework - System Architecture & Infrastructure',
             title_style, 50, y_pos, 1500, 50)

    y_pos += 80

    # ===== TOP: DATABASE & SERVERS =====
    # Supabase Database (top center)
    add_cell('db', 'Supabase\nPostgreSQL Database\n\n(Users, Inventory, Sales,\nDispatches, Locations,\nExpenses, Suppliers)',
             database_style, 600, y_pos, 400, 140)

    y_pos += 170

    # Cloud/Infrastructure box
    add_cell('cloud', 'Cloud Infrastructure\n(Supabase Hosting)',
             infrastructure_style, 600, y_pos, 400, 50)

    y_pos += 80

    # ===== MIDDLE LAYER: CORE SYSTEM =====
    # BCD Siomai Web System (Center)
    add_cell('system', 'BCD Siomai\nWeb-Based System\n\n(React Frontend + Express Backend)\nSocket.io, OSRM, Redis Cache',
             system_style, 550, y_pos, 500, 160)

    # Connections from DB to System
    add_connector('db', 'system', 'Read/Write Data\nAPI Calls')

    y_pos += 180

    # ===== LEFT SIDE: ADMIN COMPONENTS =====
    # Admin Computer
    add_cell('admin_device', 'Admin Dashboard\nComputer/Laptop\n\n(Web Browser)',
             device_style, 50, y_pos-100, 250, 130)

    # Admin User
    add_cell('admin_user', 'ADMIN/OWNER',
             user_style, 100, y_pos-280, 150, 140)

    add_connector('admin_user', 'admin_device', 'Operates')
    add_connector('admin_device', 'system', 'System Access\n(Login, Dashboard, Reports)')
    add_connector('system', 'admin_device', 'Real-time Updates\nAlerts, Maps, Data')

    # ===== RIGHT SIDE: VENDOR COMPONENTS =====
    # Vendor Devices (Multiple)
    add_cell('vendor_device', 'Vendor Mobile Devices\n(Smartphones/Tablets)\n\n(React Native/PWA App)',
             device_style, 1300, y_pos-100, 250, 130)

    # Vendor Users
    add_cell('vendor_user', 'VENDORS\n(Cart Operators)',
             user_style, 1350, y_pos-280, 150, 140)

    add_connector('vendor_user', 'vendor_device', 'Operates')
    add_connector('vendor_device', 'system', 'Location Updates\nSales Entries')
    add_connector('system', 'vendor_device', 'Dispatch Assignment\nInventory Updates')

    # ===== BOTTOM: EXTERNAL SYSTEMS & INFRASTRUCTURE =====
    y_pos += 200

    # GPS/Location Services
    add_cell('gps', 'Mobile GPS\nServices',
             infrastructure_style, 150, y_pos, 200, 80)
    add_connector('vendor_device', 'gps', 'GPS Coordinates')
    add_connector('gps', 'system', 'Location Data')

    # OSRM Route Optimization
    add_cell('osrm', 'OSRM Route\nOptimizer',
             infrastructure_style, 450, y_pos, 200, 80)
    add_connector('system', 'osrm', 'Route Request')
    add_connector('osrm', 'system', 'Optimized Routes')

    # Local Network (Admin & Vendors)
    add_cell('network', 'Internet/Local Network\nWiFi, Mobile 4G/5G',
             network_style, 750, y_pos, 200, 80)
    add_connector('admin_device', 'network', 'Connect')
    add_connector('vendor_device', 'network', 'Connect')
    add_connector('network', 'system', 'Data Transmission')

    # Redis Cache
    add_cell('redis', 'Redis Cache\nRoute Cache\nSession Cache',
             infrastructure_style, 1050, y_pos, 200, 80)
    add_connector('system', 'redis', 'Cache Operations')
    add_connector('redis', 'system', 'Cached Data')

    # Reporting/Email Service
    add_cell('email', 'Email Service\nReport Distribution',
             infrastructure_style, 1350, y_pos, 200, 80)
    add_connector('system', 'email', 'Generate & Send\nReports')

    # ===== LEGEND =====
    y_pos += 120

    add_cell('legend_bg',
             'COMPONENT TYPES',
             'fontSize=12;fontStyle=1;fillColor=#ECF0F1;strokeColor=#34495E;strokeWidth=1;rounded=1;align=center;verticalAlign=middle',
             50, y_pos, 1500, 30)

    y_pos += 40

    legend_items = [
        ('Database (D1-D6)', database_style, 50, '180'),
        ('Core System', system_style, 280, '180'),
        ('User/Actor', user_style, 510, '140'),
        ('Device', device_style, 740, '180'),
        ('External Infra', infrastructure_style, 1050, '180'),
        ('Network', network_style, 1300, '180'),
    ]

    for label, style, x, width in legend_items:
        add_cell(f'leg_{x}', label, f'{style};fontSize=10',
                x, y_pos, int(width), 50)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_operational_framework_proper()

    with open('BCD_Siomai_Operational_Framework_Proper.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] BCD Siomai Operational Framework (Proper Format) created!")
    print("    File: BCD_Siomai_Operational_Framework_Proper.drawio")
    print("    Shows: System architecture, users, devices, infrastructure, and data flows")
