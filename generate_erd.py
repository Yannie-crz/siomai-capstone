#!/usr/bin/env python3
"""
Generate BCD Siomai ERD (Entity-Relationship Diagram) in Draw.io format
Shows all tables, fields, and relationships
"""

import xml.etree.ElementTree as ET

def create_erd():
    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai ERD')
    diagram.set('id', 'BCD_Siomai_ERD')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '2400')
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

    def add_connector(source_id, target_id, label, rel_type):
        edge = ET.SubElement(root_node, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', f'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=10;fontColor=#000000;labelBackgroundColor=#ffffff;{rel_type}')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)
        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    title_style = 'fontSize=18;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1'
    table_style = 'fontSize=11;fontFamily=monospace;fillColor=#E3F2FD;strokeColor=#0D47A1;strokeWidth=2;align=left;verticalAlign=top;overflow=hidden;rounded=0'
    pk_style = 'fontSize=10;fontStyle=1;fillColor=#FFF9C4;fontColor=#000000'
    fk_style = 'fontSize=10;fillColor=#FFCCBC;fontColor=#000000'
    field_style = 'fontSize=9;fontFamily=monospace;fillColor=#ffffff;fontColor=#000000'

    add_cell('title', 'BCD SIOMAI - ENTITY RELATIONSHIP DIAGRAM (ERD)', title_style, 400, 20, 1600, 50)

    # Define tables with their fields
    tables = {
        'users': {
            'x': 100, 'y': 120,
            'fields': [
                ('user_id', 'PK', 'UUID'),
                ('email', 'UK', 'VARCHAR'),
                ('password', '', 'VARCHAR HASHED'),
                ('role', '', 'ENUM admin|vendor'),
                ('name', '', 'VARCHAR'),
                ('phone', '', 'VARCHAR'),
                ('status', '', 'ENUM active|inactive'),
                ('created_at', '', 'TIMESTAMP'),
                ('updated_at', '', 'TIMESTAMP'),
            ]
        },
        'carts': {
            'x': 500, 'y': 120,
            'fields': [
                ('cart_id', 'PK', 'UUID'),
                ('vendor_id', 'FK', 'UUID → users'),
                ('cart_number', 'UK', 'VARCHAR'),
                ('capacity', '', 'INT'),
                ('status', '', 'ENUM active|inactive'),
                ('created_at', '', 'TIMESTAMP'),
            ]
        },
        'inventory': {
            'x': 900, 'y': 120,
            'fields': [
                ('product_id', 'PK', 'UUID'),
                ('product_name', '', 'VARCHAR'),
                ('category', '', 'VARCHAR'),
                ('unit_price', '', 'DECIMAL'),
                ('current_stock', '', 'INT'),
                ('reorder_threshold', '', 'INT'),
                ('reorder_qty', '', 'INT'),
                ('created_at', '', 'TIMESTAMP'),
            ]
        },
        'suppliers': {
            'x': 1300, 'y': 120,
            'fields': [
                ('supplier_id', 'PK', 'UUID'),
                ('supplier_name', '', 'VARCHAR'),
                ('contact_person', '', 'VARCHAR'),
                ('phone', '', 'VARCHAR'),
                ('email', '', 'VARCHAR'),
                ('address', '', 'TEXT'),
                ('status', '', 'ENUM active|inactive'),
            ]
        },
        'sales': {
            'x': 100, 'y': 500,
            'fields': [
                ('sale_id', 'PK', 'UUID'),
                ('vendor_id', 'FK', 'UUID → users'),
                ('cart_id', 'FK', 'UUID → carts'),
                ('product_id', 'FK', 'UUID → inventory'),
                ('quantity_sold', '', 'INT'),
                ('unit_price', '', 'DECIMAL'),
                ('total_amount', '', 'DECIMAL'),
                ('sale_date', '', 'TIMESTAMP'),
                ('notes', '', 'TEXT'),
            ]
        },
        'dispatches': {
            'x': 500, 'y': 500,
            'fields': [
                ('dispatch_id', 'PK', 'UUID'),
                ('cart_id', 'FK', 'UUID → carts'),
                ('vendor_id', 'FK', 'UUID → users'),
                ('dispatch_date', '', 'DATE'),
                ('status', '', 'ENUM pending|dispatched|returned|reconciled|archived'),
                ('expected_return', '', 'DATETIME'),
                ('actual_return', '', 'DATETIME'),
                ('created_at', '', 'TIMESTAMP'),
            ]
        },
        'dispatch_items': {
            'x': 900, 'y': 500,
            'fields': [
                ('dispatch_item_id', 'PK', 'UUID'),
                ('dispatch_id', 'FK', 'UUID → dispatches'),
                ('product_id', 'FK', 'UUID → inventory'),
                ('quantity_expected', '', 'INT'),
                ('quantity_sold', '', 'INT'),
                ('quantity_returned', '', 'INT'),
                ('quantity_used', '', 'INT'),
                ('discrepancy', '', 'INT (expected - actual)'),
            ]
        },
        'locations': {
            'x': 1300, 'y': 500,
            'fields': [
                ('location_id', 'PK', 'UUID'),
                ('vendor_id', 'FK', 'UUID → users'),
                ('cart_id', 'FK', 'UUID → carts'),
                ('latitude', '', 'DECIMAL'),
                ('longitude', '', 'DECIMAL'),
                ('quadrant', '', 'VARCHAR (Q0305)'),
                ('timestamp', '', 'TIMESTAMP'),
                ('accuracy', '', 'FLOAT (meters)'),
            ]
        },
        'expenses': {
            'x': 100, 'y': 880,
            'fields': [
                ('expense_id', 'PK', 'UUID'),
                ('vendor_id', 'FK', 'UUID → users'),
                ('category', '', 'VARCHAR'),
                ('amount', '', 'DECIMAL'),
                ('description', '', 'TEXT'),
                ('receipt_url', '', 'VARCHAR (S3 path)'),
                ('expense_date', '', 'DATE'),
                ('created_at', '', 'TIMESTAMP'),
            ]
        },
        'dispatch_routes': {
            'x': 500, 'y': 880,
            'fields': [
                ('route_id', 'PK', 'UUID'),
                ('dispatch_id', 'FK', 'UUID → dispatches'),
                ('waypoints', '', 'JSON (lat, lng array)'),
                ('distance_km', '', 'DECIMAL'),
                ('estimated_time', '', 'INT (minutes)'),
                ('optimization_score', '', 'DECIMAL (0-1)'),
                ('created_at', '', 'TIMESTAMP'),
            ]
        }
    }

    # Draw all tables
    for table_name, table_data in tables.items():
        fields = table_data['fields']
        height = 30 + (len(fields) * 25)

        # Table header
        header_text = f"{table_name.upper()}"
        add_cell(f'{table_name}_header', header_text,
                f'fontSize=12;fontStyle=1;fillColor=#0D47A1;fontColor=#ffffff;align=center;verticalAlign=middle',
                table_data['x'], table_data['y'], 280, 30)

        # Fields
        y_offset = table_data['y'] + 30
        for i, (field_name, field_type, data_type) in enumerate(fields):
            if field_type == 'PK':
                style = pk_style
                prefix = 'PK '
            elif field_type == 'FK':
                style = fk_style
                prefix = 'FK '
            elif field_type == 'UK':
                style = 'fontSize=10;fontStyle=1;fillColor=#C8E6C9;fontColor=#000000'
                prefix = 'UK '
            else:
                style = field_style
                prefix = '   '

            field_text = f"{prefix}{field_name}: {data_type}"
            add_cell(f'{table_name}_field_{i}', field_text, style,
                    table_data['x'], y_offset, 280, 25)
            y_offset += 25

        # Add table container
        add_cell(f'{table_name}_box', '',
                f'fillColor=none;strokeColor=#0D47A1;strokeWidth=2;rounded=0',
                table_data['x'], table_data['y'], 280, height)

    # Relationships (Foreign Keys)
    relationships = [
        ('carts', 'users', '1:N', 'vendor_id'),
        ('sales', 'users', 'N:1', 'vendor_id'),
        ('sales', 'carts', 'N:1', 'cart_id'),
        ('sales', 'inventory', 'N:1', 'product_id'),
        ('dispatches', 'carts', 'N:1', 'cart_id'),
        ('dispatches', 'users', 'N:1', 'vendor_id'),
        ('dispatch_items', 'dispatches', 'N:1', 'dispatch_id'),
        ('dispatch_items', 'inventory', 'N:1', 'product_id'),
        ('locations', 'users', 'N:1', 'vendor_id'),
        ('locations', 'carts', 'N:1', 'cart_id'),
        ('expenses', 'users', 'N:1', 'vendor_id'),
        ('dispatch_routes', 'dispatches', '1:1', 'dispatch_id'),
    ]

    for source, target, rel_type, fk_name in relationships:
        add_connector(f'{source}_box', f'{target}_box', rel_type, 'endArrow=ERone;startArrow=ERmany;endFill=0;startFill=0;strokeWidth=1.5')

    # Legend
    add_cell('legend_title', 'LEGEND',
            'fontSize=12;fontStyle=1;fillColor=#E0E0E0;strokeColor=#424242;strokeWidth=1;align=left',
            100, 1300, 800, 25)

    add_cell('legend_pk', 'PK = Primary Key (Unique identifier)',
            pk_style, 100, 1330, 250, 25)
    add_cell('legend_fk', 'FK = Foreign Key (References other table)',
            fk_style, 400, 1330, 300, 25)
    add_cell('legend_uk', 'UK = Unique Key (Unique constraint)',
            'fontSize=10;fontStyle=1;fillColor=#C8E6C9;fontColor=#000000', 750, 1330, 250, 25)

    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_erd()
    with open('BCD_Siomai_ERD.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)
    print('OK - BCD_Siomai_ERD.drawio created')
