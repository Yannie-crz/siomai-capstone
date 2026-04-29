#!/usr/bin/env python3
"""
Generate BCD Siomai Use Scenarios (not Use Cases)
Shows step-by-step workflows and interactions
"""

import xml.etree.ElementTree as ET

def create_use_scenarios():
    """Create comprehensive use scenario diagrams"""

    root = ET.Element('mxfile')
    root.set('host', 'app.diagrams.net')
    root.set('modified', '2026-04-23T00:00:00.000Z')
    root.set('agent', 'Claude Code')
    root.set('version', '14.0.1')

    diagram = ET.SubElement(root, 'diagram')
    diagram.set('name', 'BCD Siomai - Use Scenarios')
    diagram.set('id', 'BCD_Siomai_Use_Scenarios')

    mxGraphModel = ET.SubElement(diagram, 'mxGraphModel')
    mxGraphModel.set('dx', '2000')
    mxGraphModel.set('dy', '2800')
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
    mxGraphModel.set('pageHeight', '2800')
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
        edge.set('style', 'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;fontSize=11;strokeWidth=2;fontColor=#000000;labelBackgroundColor=#ffffff')
        edge.set('edge', '1')
        edge.set('parent', '1')
        edge.set('source', source_id)
        edge.set('target', target_id)

        geometry = ET.SubElement(edge, 'mxGeometry')
        geometry.set('relative', '1')
        geometry.set('as', 'geometry')

    # Define Styles
    title_style = 'fontSize=18;fontStyle=1;fillColor=#2C3E50;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1'
    scenario_title = 'fontSize=14;fontStyle=1;fillColor=#1565C0;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1'
    step_style = 'fontSize=12;fillColor=#E3F2FD;strokeColor=#0D47A1;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'
    actor_style = 'fontSize=12;fontStyle=1;fillColor=#B3E5FC;strokeColor=#01579B;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'
    system_style = 'fontSize=12;fontStyle=1;fillColor=#C8E6C9;strokeColor=#1B5E20;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'
    decision_style = 'fontSize=11;fillColor=#FFF9C4;strokeColor=#F57F17;strokeWidth=2;align=center;verticalAlign=middle;shape=rhombus'
    result_style = 'fontSize=11;fillColor=#C8E6C9;strokeColor=#2E7D32;strokeWidth=2;align=center;verticalAlign=middle;rounded=1'

    y = 30

    # ===== TITLE =====
    add_cell('title', 'BCD SIOMAI - USE SCENARIOS (Step-by-Step Workflows)',
             title_style, 200, y, 1600, 50)

    y = 100

    # ===== SCENARIO 1: ADMIN - MORNING DISPATCH APPROVAL =====
    add_cell('scenario1_title', 'SCENARIO 1: Admin Morning - Dispatch Approval & Route Optimization',
             scenario_title, 50, y, 900, 40)

    y += 60

    # Scenario 1 steps
    steps_s1 = [
        ('1. Admin Login', 'Admin logs in\nto dashboard', actor_style, 100),
        ('2. Check Pending', 'System displays\npending dispatch\nrequests', system_style, 250),
        ('3. Review Items', 'Admin reviews\nload-out items\nand quantities', step_style, 400),
        ('4. Approve Dispatch', 'Admin clicks\n"Approve"', actor_style, 550),
        ('5. Route Optimize', 'System calls OSRM\nto optimize route', system_style, 700),
        ('6. Broadcast Route', 'WebSocket sends\nroute to Vendor\nphone', system_style, 850),
        ('7. Vendor Notified', 'Vendor receives\nroute on mobile\napp', actor_style, 1000),
    ]

    for step_name, step_desc, style, x in steps_s1:
        add_cell(f's1_{x}', f'{step_name}\n{step_desc}', style, x, y, 120, 100)

        if x < 1000:
            next_x = steps_s1[[s[3] for s in steps_s1].index(x) + 1][3]
            add_connector(f's1_{x}', f's1_{next_x}', '')

    y += 130

    # ===== SCENARIO 2: VENDOR - DAILY SALES RECORDING =====
    add_cell('scenario2_title', 'SCENARIO 2: Vendor - Daily Sales Recording & Location Tracking',
             scenario_title, 50, y, 900, 40)

    y += 60

    steps_s2 = [
        ('1. Vendor Login', 'Vendor logs in\nto mobile app', actor_style, 100),
        ('2. Accept Route', 'Vendor accepts\ndispatch route', actor_style, 250),
        ('3. Start GPS', 'Mobile streams\nGPS coordinates\nreal-time', system_style, 400),
        ('4. Sell Item', 'Vendor sells\nproduct to\ncustomer', actor_style, 550),
        ('5. Record Sale', 'Vendor enters\nsale details\nin app', actor_style, 700),
        ('6. Update Inventory', 'System deducts\nstock instantly', system_style, 850),
        ('7. Admin Notified', 'Admin dashboard\nupdates in\nreal-time', system_style, 1000),
    ]

    for step_name, step_desc, style, x in steps_s2:
        add_cell(f's2_{x}', f'{step_name}\n{step_desc}', style, x, y, 120, 100)

        if x < 1000:
            next_x = steps_s2[[s[3] for s in steps_s2].index(x) + 1][3]
            add_connector(f's2_{x}', f's2_{next_x}', '')

    y += 130

    # ===== SCENARIO 3: ADMIN - EVENING RECONCILIATION =====
    add_cell('scenario3_title', 'SCENARIO 3: Admin - Evening Reconciliation Process',
             scenario_title, 50, y, 900, 40)

    y += 60

    steps_s3 = [
        ('1. Vendor Returns', 'Vendor submits\nreturn request\nwith unsold items', actor_style, 100),
        ('2. System Calculates', 'System calculates:\nExpected vs Actual\nSales vs Revenue', system_style, 250),
        ('3. Discrepancy Check', 'Any issues\nfound?', decision_style, 400),
        ('4a. No Issues', 'Auto-approve\nreconciliation', result_style, 520),
        ('4b. Issues Found', 'Flag for\nAdmin review', step_style, 650),
        ('5. Admin Reviews', 'Admin investigates\ndiscrepancies', actor_style, 780),
        ('6. Archive Dispatch', 'Reconciliation\ncomplete -\nArchive record', system_style, 920),
    ]

    x_positions = [100, 250, 400, 520, 650, 780, 920]
    for i, (step_name, step_desc, style, x) in enumerate(steps_s3):
        add_cell(f's3_{x}', f'{step_name}\n{step_desc}', style, x, y, 110, 100)

        if i < len(steps_s3) - 1:
            if step_name.startswith('3. Discrepancy'):
                # Decision branching
                add_connector(f's3_400', f's3_520', 'No')
                add_connector(f's3_400', f's3_650', 'Yes')
            elif step_name.startswith('4a') or step_name.startswith('4b'):
                add_connector(f's3_{x}', f's3_780', '')
            else:
                next_idx = i + 1
                while next_idx < len(steps_s3) and steps_s3[next_idx][3] in [520, 650]:
                    next_idx += 1
                if next_idx < len(steps_s3):
                    next_x = steps_s3[next_idx][3]
                    if x != 400:
                        add_connector(f's3_{x}', f's3_{next_x}', '')

    y += 130

    # ===== SCENARIO 4: ADMIN - NIGHT REPORTING & FORECASTING =====
    add_cell('scenario4_title', 'SCENARIO 4: Admin - Night Reporting & Forecasting',
             scenario_title, 50, y, 900, 40)

    y += 60

    steps_s4 = [
        ('1. System Trigger', 'Scheduler triggers\nreport generation\nat 8 PM', system_style, 100),
        ('2. Aggregate Data', 'System fetches:\n- Sales records\n- Dispatch logs\n- Location data', system_style, 250),
        ('3. Calculate KPIs', 'Calculates:\nTotal sales, count,\nrevenue, stock', system_style, 400),
        ('4. Generate Forecast', 'Analyzes trends:\n7-day & 30-day\ndemand patterns', system_style, 550),
        ('5. Create Report', 'Generates:\nDaily summary\n+ Forecast + CSV', system_style, 700),
        ('6. Email Admin', 'Sends report\nto admin email', system_style, 850),
        ('7. Archive Data', 'Historical logs\narchived in DB', system_style, 1000),
    ]

    for step_name, step_desc, style, x in steps_s4:
        add_cell(f's4_{x}', f'{step_name}\n{step_desc}', style, x, y, 120, 100)

        if x < 1000:
            next_x = steps_s4[[s[3] for s in steps_s4].index(x) + 1][3]
            add_connector(f's4_{x}', f's4_{next_x}', '')

    y += 130

    # ===== SCENARIO 5: VENDOR - INVENTORY LOW-STOCK ALERT =====
    add_cell('scenario5_title', 'SCENARIO 5: Vendor - Low-Stock Alert Response',
             scenario_title, 50, y, 900, 40)

    y += 60

    steps_s5 = [
        ('1. Running Low', 'Vendor notices\nlow stock during\nday', actor_style, 100),
        ('2. Check App', 'App shows\nlow-stock status\n(highlighted)', system_style, 250),
        ('3. Contact Admin', 'Vendor sends\nmessage to Admin\nvia app', actor_style, 400),
        ('4. Admin Responds', 'Admin approves\nadditional stock\ndeployment', actor_style, 550),
        ('5. New Dispatch', 'Admin creates\nnew dispatch\nwith more items', system_style, 700),
        ('6. Route Optimized', 'System calculates\noptimal route\nto vendor', system_style, 850),
        ('7. Vendor Receives', 'Vendor gets\nnotification of\nincoming stock', actor_style, 1000),
    ]

    for step_name, step_desc, style, x in steps_s5:
        add_cell(f's5_{x}', f'{step_name}\n{step_desc}', style, x, y, 120, 100)

        if x < 1000:
            next_x = steps_s5[[s[3] for s in steps_s5].index(x) + 1][3]
            add_connector(f's5_{x}', f's5_{next_x}', '')

    y += 140

    # ===== KEY ACTORS LEGEND =====
    add_cell('legend_title', 'KEY ELEMENTS',
             'fontSize=12;fontStyle=1;fillColor=#E0E0E0;strokeColor=#424242;strokeWidth=1;align=left',
             50, y, 900, 30)

    y += 40

    add_cell('legend_actor', 'ACTOR\n(User Actions)', actor_style, 100, y, 150, 80)
    add_cell('legend_system', 'SYSTEM\n(Automated Process)', system_style, 350, y, 150, 80)
    add_cell('legend_step', 'STEP\n(Standard Action)', step_style, 600, y, 150, 80)
    add_cell('legend_decision', 'DECISION\n(Conditional Path)', decision_style, 850, y, 150, 80)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_use_scenarios()

    with open('BCD_Siomai_UseScenarios.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] BCD Siomai Use Scenarios created!")
    print("    File: BCD_Siomai_UseScenarios.drawio")
    print("\n=== 5 USE SCENARIOS INCLUDED ===")
    print("    1. Admin Morning - Dispatch Approval & Route Optimization")
    print("    2. Vendor - Daily Sales Recording & Location Tracking")
    print("    3. Admin - Evening Reconciliation Process")
    print("    4. Admin - Night Reporting & Forecasting")
    print("    5. Vendor - Low-Stock Alert Response")
