#!/usr/bin/env python3
"""
Generate BCD Siomai Operational Framework with Professional Layout
"""

import xml.etree.ElementTree as ET

def create_operational_framework_pro():
    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai Operational Framework')
    diagram.set('id', 'BCD_Siomai_OP_Framework')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '2000')
    mxGraphModel.set('dy', '1800')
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

    def add_connector(source_id, target_id, label):
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=12;strokeWidth=2.5;fontColor=#000000;labelBackgroundColor=#ffffff')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)
        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    title_style = 'fontSize=20;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1'
    db_style = 'fontSize=14;fontStyle=1;shape=cylinder;fillColor=#E8F5E9;strokeColor=#1B5E20;strokeWidth=3;align=center;verticalAlign=bottom;spacingTop=-10'
    system_style = 'fontSize=14;fontStyle=1;shape=rectangle;fillColor=#E3F2FD;strokeColor=#0D47A1;strokeWidth=3;align=center;verticalAlign=middle;rounded=2'
    admin_style = 'fontSize=13;fontStyle=1;shape=rectangle;fillColor=#B3E5FC;strokeColor=#01579B;strokeWidth=2.5;align=center;verticalAlign=middle;rounded=1'
    vendor_style = 'fontSize=13;fontStyle=1;shape=rectangle;fillColor=#FFE0B2;strokeColor=#E65100;strokeWidth=2.5;align=center;verticalAlign=middle;rounded=1'
    external_style = 'fontSize=12;fontStyle=1;shape=rectangle;fillColor=#F3E5F5;strokeColor=#4A148C;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'
    device_style = 'fontSize=12;fontStyle=1;shape=rectangle;fillColor=#FFF9C4;strokeColor=#F57F17;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'
    network_style = 'fontSize=12;fontStyle=1;shape=rectangle;fillColor=#FFCCBC;strokeColor=#BF360C;strokeWidth=2.5;align=center;verticalAlign=middle;dashed=1;rounded=1'

    add_cell('title', 'BCD SIOMAI - OPERATIONAL FRAMEWORK', title_style, 300, 30, 1400, 50)
    add_cell('supabase', 'SUPABASE\n(PostgreSQL)', db_style, 850, 130, 200, 180)
    add_cell('admin', 'ADMIN/OWNER\nWeb Dashboard', admin_style, 100, 400, 200, 120)
    add_cell('web_system', 'BCD SIOMAI\nWeb-Based System\n(Backend + Frontend)', system_style, 700, 330, 280, 160)
    add_cell('vendor', 'VENDOR\nMobile App', vendor_style, 1600, 400, 200, 120)
    add_cell('printer_admin', 'PRINTER\n(Reports)', device_style, 150, 650, 120, 100)
    add_cell('printer_vendor', 'MOBILE GPS\n(Location)', device_style, 1700, 650, 120, 100)
    add_cell('datastore1', 'Data Stores\nD1-D6', '#FFF9C4;strokeColor=#F57F17;strokeWidth=2;fontSize=12;fontStyle=1;align=center;verticalAlign=middle;rounded=1', 700, 750, 280, 80)
    add_cell('network', 'LOCAL NETWORK\nSocket.io WebSocket', network_style, 400, 950, 800, 80)
    add_cell('osrm', 'OSRM\nRoute Optimizer', external_style, 200, 1200, 180, 100)
    add_cell('redis', 'REDIS\nCache Layer', external_style, 600, 1200, 180, 100)
    add_cell('email', 'EMAIL SERVICE\nReports', external_style, 1000, 1200, 180, 100)
    add_cell('maps', 'LEAFLET MAPS\nLive Tracking', external_style, 1400, 1200, 180, 100)

    add_connector('admin', 'web_system', 'Approvals, Updates')
    add_connector('web_system', 'admin', 'Dashboard, Alerts')
    add_connector('vendor', 'web_system', 'Sales, GPS, Updates')
    add_connector('web_system', 'vendor', 'Routes, Notifications')
    add_connector('web_system', 'supabase', 'Read/Write Data')
    add_connector('supabase', 'web_system', 'Query Results')
    add_connector('web_system', 'printer_admin', 'Print Reports')
    add_connector('web_system', 'printer_vendor', 'Location Data')
    add_connector('web_system', 'network', 'WebSocket Events')
    add_connector('network', 'web_system', 'Real-time Updates')
    add_connector('web_system', 'osrm', 'Route Request')
    add_connector('osrm', 'web_system', 'Optimized Routes')
    add_connector('web_system', 'redis', 'Cache Store/Get')
    add_connector('redis', 'web_system', 'Cached Data')
    add_connector('web_system', 'email', 'Send Reports')
    add_connector('web_system', 'maps', 'Location Update')
    add_connector('maps', 'web_system', 'Map Data')
    add_connector('admin', 'network', 'Connect')
    add_connector('vendor', 'network', 'Connect')

    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_operational_framework_pro()
    with open('BCD_Siomai_Operational_Framework_Proper.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)
    print('OK - BCD_Siomai_Operational_Framework_Proper.drawio created')
