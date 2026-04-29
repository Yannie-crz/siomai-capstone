#!/usr/bin/env python3
"""
Generate Operational Framework as Draw.io swimlane diagram (XML)
"""

import xml.etree.ElementTree as ET

def create_operational_framework_drawio():
    """Create operational framework as Draw.io XML"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'SIOMIACA Operational Framework')
    diagram.set('id', 'SIOMIACA_OP_Framework')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '1400')
    mxGraphModel.set('dy', '2000')
    mxGraphModel.set('grid', '1')
    mxGraphModel.set('gridSize', '10')
    mxGraphModel.set('guides', '1')
    mxGraphModel.set('tooltips', '1')
    mxGraphModel.set('connect', '1')
    mxGraphModel.set('arrows', '1')
    mxGraphModel.set('fold', '1')
    mxGraphModel.set('page', '1')
    mxGraphModel.set('pageScale', '1')
    mxGraphModel.set('pageWidth', '1400')
    mxGraphModel.set('pageHeight', '2000')
    mxGraphModel.set('background', '#ffffff')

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

    def add_connector(parent, source_id, target_id, label):
        edge = ET.SubElement(parent, 'mxCell')
        edge.set('id', f'{source_id}_to_{target_id}')
        edge.set('value', label)
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;fontSize=9')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define styles
    title_style = 'fontSize=18;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;rounded=1'
    time_style = 'fontSize=14;fontStyle=1;fillColor=#E8DAEF;strokeColor=#8E44AD;strokeWidth=2;rounded=1'
    admin_style = 'fontSize=11;fillColor=#E8F4F8;strokeColor=#3498DB;strokeWidth=1.5;rounded=1'
    vendor_style = 'fontSize=11;fillColor=#FFE8E8;strokeColor=#E74C3C;strokeWidth=1.5;rounded=1'
    process_style = 'fontSize=11;fillColor=#D4E6F1;strokeColor=#2874A6;strokeWidth=1.5;rounded=1'
    success_style = 'fontSize=11;fillColor=#D5F4E6;strokeColor=#27AE60;strokeWidth=1.5;rounded=1'

    y_pos = 30

    # Title
    add_cell(root_node, 'title', 'SIOMIACA Operational Framework - Daily Workflows',
             title_style, 50, y_pos, 1300, 50)
    y_pos += 80

    # ===== MORNING STARTUP =====
    add_cell(root_node, 'time1', '6:00 AM - MORNING STARTUP',
             time_style, 50, y_pos, 1300, 40)
    y_pos += 60

    # Admin morning
    add_cell(root_node, 'admin_morning', 'ADMIN - Morning\n\nLogin & Dashboard\nCheck low-stock items\nReview reconciliation\nPrepare dispatch queue',
             admin_style, 50, y_pos, 620, 120)

    # Vendor morning
    add_cell(root_node, 'vendor_morning', 'VENDOR - Morning\n\nLogin & accept dispatch\nPhysically count items\nConfirm cart readiness\nPrepare for delivery',
             vendor_style, 730, y_pos, 620, 120)

    y_pos += 150

    # Dispatch process
    add_cell(root_node, 'p3_morning', 'P3: Dispatch Approval & Route Optimization\nAdmin approves load-out → OSRM optimizes routes → WebSocket broadcasts',
             success_style, 50, y_pos, 1300, 50)
    y_pos += 80

    # ===== THROUGHOUT THE DAY =====
    add_cell(root_node, 'time2', '6:30 AM - 5:00 PM - DAILY OPERATIONS',
             time_style, 50, y_pos, 1300, 40)
    y_pos += 60

    # Morning operations (6:30-12:00)
    add_cell(root_node, 'morning_ops', 'MORNING (6:30-12:00)\n\nVendors stream GPS\nAdmin monitors live map\nVendors record sales\nInventory auto-updates\nLow-stock alerts trigger',
             admin_style, 50, y_pos, 420, 130)

    # Afternoon operations (12:00-5:00)
    add_cell(root_node, 'afternoon_ops', 'AFTERNOON (12:00-5:00)\n\nPeak sales period\nMultiple transactions\nInventory deductions\nNew dispatch approvals\nRoute optimizations',
             vendor_style, 520, y_pos, 420, 130)

    # Continuous operations
    add_cell(root_node, 'continuous_ops', 'CONTINUOUS (ALL DAY)\n\nP2: Sales recording\nP4: Location tracking\nWebSocket events\nQuadrant calculations\nReal-time sync',
             process_style, 990, y_pos, 360, 130)

    y_pos += 160

    # Core processes
    add_cell(root_node, 'core_processes', 'Core Processes Running in Parallel\nP2: Sales & Inventory  |  P3: Dispatch Management  |  P4: Location Tracking  |  Real-time DB Sync',
             process_style, 50, y_pos, 1300, 50)
    y_pos += 80

    # ===== EVENING RECONCILIATION =====
    add_cell(root_node, 'time3', '5:00 PM - 8:00 PM - EVENING RECONCILIATION',
             time_style, 50, y_pos, 1300, 40)
    y_pos += 60

    # Step 1
    add_cell(root_node, 'recon_step1', 'Step 1: Return\n\nVendor submits\nreturn request\n(unsold items)',
             vendor_style, 50, y_pos, 300, 110)

    # Step 2
    add_cell(root_node, 'recon_step2', 'Step 2: Auto Reconcile\n\nCompare expected\nvs actual items\nand revenue',
             process_style, 400, y_pos, 300, 110)

    # Step 3
    add_cell(root_node, 'recon_step3', 'Step 3: Admin Review\n\nReview\ndiscrepancies\nif issues found',
             admin_style, 750, y_pos, 300, 110)

    # Step 4
    add_cell(root_node, 'recon_step4', 'Step 4: Archive\n\nDispatch archived\nHistorical logs\nretained',
             success_style, 1100, y_pos, 250, 110)

    # Connectors for steps
    for i, source in enumerate(['recon_step1', 'recon_step2', 'recon_step3']):
        target_id = ['recon_step2', 'recon_step3', 'recon_step4'][i]
        add_connector(root_node, source, target_id, '')

    y_pos += 140

    # ===== NIGHT REPORTING =====
    add_cell(root_node, 'time4', '8:00 PM - 2:00 AM - NIGHT REPORTING & FORECASTING',
             time_style, 50, y_pos, 1300, 40)
    y_pos += 60

    # P5: Reports
    add_cell(root_node, 'p5_daily', 'P5: Daily Summary Generation\n\nTotal sales amount  |  Transaction count  |  Revenue by category\nStock levels  |  Active vendors  |  Dispatch count',
             process_style, 50, y_pos, 400, 120)

    # P5: Forecasts
    add_cell(root_node, 'p5_forecast', 'P5: Forecast Calculations\n\nDemand trend (7/30 day)  |  Stock projections\nRevenue forecasts  |  Reorder recommendations\nVendor performance ranking',
             process_style, 520, y_pos, 400, 120)

    # P5: Distribution
    add_cell(root_node, 'p5_distribute', 'P5: Report Distribution\n\nEmail report sent to Admin\nDashboard updated\nAlerts triggered\nData archived',
             success_style, 990, y_pos, 360, 120)

    y_pos += 150

    # ===== KEY METRICS =====
    add_cell(root_node, 'time5', 'KEY METRICS & KPIs MONITORED',
             '#D5F4E6;strokeColor=#27AE60;strokeWidth=2;fontSize=13;fontStyle=1;rounded=1',
             50, y_pos, 1300, 40)
    y_pos += 60

    kpis = [
        ('Sales KPIs\n\nToday\'s total\nTransaction count\nRevenue by category\nPayment breakdown',
         50, 300),
        ('Inventory KPIs\n\nCurrent stock\nLow-stock items\nReorder dates\nTurnover ratio',
         400, 300),
        ('Dispatch KPIs\n\nActive count\nAccuracy rate\nAvg duration\nVendor ranking',
         750, 300),
        ('Location KPIs\n\nActive vendors\nQuadrant heatmap\nUpdate frequency\nLast timestamp',
         1100, 300),
    ]

    for kpi_text, x, width in kpis:
        add_cell(root_node, f'kpi_{x}', kpi_text,
                 '#D1F2EB;strokeColor=#16A085;strokeWidth=1;fontSize=10;rounded=1',
                 x, y_pos, width, 130)

    y_pos += 160

    # ===== DATA FLOWS =====
    add_cell(root_node, 'time6', 'DATA FLOWS & INFORMATION ARCHITECTURE',
             '#FCE4D6;strokeColor=#D68910;strokeWidth=2;fontSize=13;fontStyle=1;rounded=1',
             50, y_pos, 1300, 40)
    y_pos += 60

    flows = [
        ('P1: Authentication\n→ D1: User Profiles\nJWT tokens, RBAC, Sessions',
         50, 280, admin_style),
        ('P2: Sales & Inventory\n→ D2, D3: Sales & Suppliers\nTransactions, Stock levels',
         400, 280, process_style),
        ('P3: Dispatches\n→ D4, D5: Dispatch & Routes\nLoad-outs, Reconciliation',
         750, 280, success_style),
        ('P4: Location\n→ D5, D6: Location & Grid\nGPS, Quadrants, Cache',
         1100, 280, vendor_style),
    ]

    for flow_text, x, width, style in flows:
        add_cell(root_node, f'flow_{x}', flow_text, style, x, y_pos, width, 120)

    y_pos += 150

    # ===== EXTERNAL SYSTEMS =====
    add_cell(root_node, 'time7', 'EXTERNAL SYSTEMS & INFRASTRUCTURE',
             '#FADBD8;strokeColor=#C0392B;strokeWidth=2;fontSize=13;fontStyle=1;rounded=1',
             50, y_pos, 1300, 40)
    y_pos += 60

    systems = [
        ('Supabase\nPostgreSQL DB', 50, 220),
        ('OSRM\nRoute Optimizer', 330, 220),
        ('Redis\nCache', 610, 220),
        ('Socket.io\nWebSocket', 890, 220),
        ('Mobile GPS\nLocation Streaming', 1170, 220),
    ]

    for system_text, x, width in systems:
        add_cell(root_node, f'sys_{x}', system_text,
                 '#FADBD8;strokeColor=#C0392B;strokeWidth=1;fontSize=10;rounded=1',
                 x, y_pos, width, 100)

    y_pos += 130

    # Footer
    add_cell(root_node, 'footer', 'SIOMIACA Operational Framework v1.0 | Last Updated: 2026-04-23 | 5 Processes | 6 Data Stores | 4 Daily Workflows',
             'fontSize=10;fontColor=#7F8C8D;fillColor=none;strokeColor=none;',
             50, y_pos, 1300, 30)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')

    return xml_str

if __name__ == '__main__':
    xml_content = create_operational_framework_drawio()

    with open('SIOMIACA_Operational_Framework.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] Draw.io file created: SIOMIACA_Operational_Framework.drawio")
    print("    Open in draw.io and export to PNG/JPEG")
