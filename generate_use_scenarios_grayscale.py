#!/usr/bin/env python3
"""
Generate BCD Siomai Use Scenarios - Grayscale (No Colors)
Professional monochrome style
"""

import xml.etree.ElementTree as ET

def create_use_scenarios_grayscale():
    """Create use scenarios with grayscale styling"""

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
    mxGraphModel.set('dy', '3000')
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
    mxGraphModel.set('pageHeight', '3000')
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
    scenario_style = 'fontSize=12;fontStyle=1;fillColor=#666666;fontColor=#ffffff;align=center;verticalAlign=middle;rounded=1;strokeColor=#000000;strokeWidth=1.5'
    step_style = 'fontSize=10;fontStyle=0;fillColor=#ffffff;strokeColor=#333333;strokeWidth=1.5;align=center;verticalAlign=middle;rounded=1'
    actor_style = 'fontSize=10;fontStyle=1;fillColor=#e0e0e0;strokeColor=#333333;strokeWidth=1.5;align=center;verticalAlign=middle;rounded=1'
    decision_style = 'fontSize=10;fillColor=#f5f5f5;strokeColor=#333333;strokeWidth=1.5;align=center;verticalAlign=middle;shape=rhombus'

    y = 30

    # ===== TITLE =====
    add_cell('title', 'BCD SIOMAI - USE SCENARIOS',
             title_style, 200, y, 1600, 50)

    y = 100

    # ===== SCENARIO 1 =====
    add_cell('s1_title', 'SCENARIO 1: Admin - Dispatch Approval & Route Optimization',
             scenario_style, 50, y, 900, 35)
    y += 50

    steps_s1 = [
        ('1. Login', 100),
        ('2. Check\nPending', 210),
        ('3. Review\nItems', 320),
        ('4. Approve', 430),
        ('5. Optimize\nRoute', 540),
        ('6. Broadcast', 650),
        ('7. Vendor\nNotified', 760),
    ]

    for step_text, x in steps_s1:
        add_cell(f's1_{x}', step_text, step_style, x, y, 90, 90)
        if x < 760:
            next_x = steps_s1[[s[1] for s in steps_s1].index(x) + 1][1]
            add_connector(f's1_{x}', f's1_{next_x}', '')

    y += 110

    # ===== SCENARIO 2 =====
    add_cell('s2_title', 'SCENARIO 2: Vendor - Daily Sales & Location Tracking',
             scenario_style, 50, y, 900, 35)
    y += 50

    steps_s2 = [
        ('1. Login', 100),
        ('2. Accept\nRoute', 210),
        ('3. Stream\nGPS', 320),
        ('4. Sell\nItem', 430),
        ('5. Record\nSale', 540),
        ('6. Update\nStock', 650),
        ('7. Admin\nNotified', 760),
    ]

    for step_text, x in steps_s2:
        add_cell(f's2_{x}', step_text, actor_style, x, y, 90, 90)
        if x < 760:
            next_x = steps_s2[[s[1] for s in steps_s2].index(x) + 1][1]
            add_connector(f's2_{x}', f's2_{next_x}', '')

    y += 110

    # ===== SCENARIO 3 =====
    add_cell('s3_title', 'SCENARIO 3: Admin - Evening Reconciliation',
             scenario_style, 50, y, 900, 35)
    y += 50

    steps_s3 = [
        ('1. Return\nRequest', 100),
        ('2. Calculate', 220),
        ('3. Check\nPass?', 350),
        ('4a. Pass', 450),
        ('4b. Issues', 550),
        ('5. Review', 650),
        ('6. Archive', 760),
    ]

    for step_text, x in steps_s3:
        add_cell(f's3_{x}', step_text,
                decision_style if 'Pass?' in step_text else (step_style if x > 350 else actor_style),
                x, y, 90, 90)

    # Connect steps
    add_connector('s3_100', 's3_220', '')
    add_connector('s3_220', 's3_350', '')
    add_connector('s3_350', 's3_450', 'Yes')
    add_connector('s3_350', 's3_550', 'No')
    add_connector('s3_450', 's3_760', '')
    add_connector('s3_550', 's3_650', '')
    add_connector('s3_650', 's3_760', '')

    y += 130

    # ===== SCENARIO 4 =====
    add_cell('s4_title', 'SCENARIO 4: Admin - Night Reporting & Forecasting',
             scenario_style, 50, y, 900, 35)
    y += 50

    steps_s4 = [
        ('1. Trigger\nReport', 100),
        ('2. Fetch\nData', 210),
        ('3. Calculate\nKPIs', 320),
        ('4. Forecast', 430),
        ('5. Generate\nReport', 540),
        ('6. Email\nAdmin', 650),
        ('7. Archive', 760),
    ]

    for step_text, x in steps_s4:
        add_cell(f's4_{x}', step_text, step_style, x, y, 90, 90)
        if x < 760:
            next_x = steps_s4[[s[1] for s in steps_s4].index(x) + 1][1]
            add_connector(f's4_{x}', f's4_{next_x}', '')

    y += 110

    # ===== SCENARIO 5 =====
    add_cell('s5_title', 'SCENARIO 5: Vendor - Low-Stock Alert Response',
             scenario_style, 50, y, 900, 35)
    y += 50

    steps_s5 = [
        ('1. Low\nStock', 100),
        ('2. Check\nApp', 210),
        ('3. Contact\nAdmin', 320),
        ('4. Admin\nApproves', 430),
        ('5. New\nDispatch', 540),
        ('6. Optimize\nRoute', 650),
        ('7. Notified', 760),
    ]

    for step_text, x in steps_s5:
        add_cell(f's5_{x}', step_text, actor_style, x, y, 90, 90)
        if x < 760:
            next_x = steps_s5[[s[1] for s in steps_s5].index(x) + 1][1]
            add_connector(f's5_{x}', f's5_{next_x}', '')

    y += 130

    # ===== LEGEND =====
    add_cell('legend_title', 'LEGEND',
             'fontSize=11;fontStyle=1;fillColor=#d0d0d0;strokeColor=#333333;strokeWidth=1;align=left;rounded=1',
             50, y, 900, 25)

    y += 35

    add_cell('leg_step', 'Standard Step', step_style, 100, y, 120, 60)
    add_cell('leg_actor', 'User Action', actor_style, 280, y, 120, 60)
    add_cell('leg_decision', 'Decision', decision_style, 460, y, 120, 60)
    add_cell('leg_desc', 'Arrows show sequence of steps in workflow',
             'fontSize=10;align=left;fillColor=none;strokeColor=none;fontColor=#000000',
             680, y, 300, 60)

    # Convert to string
    xml_str = ET.tostring(root, encoding='unicode')
    return xml_str

if __name__ == '__main__':
    xml_content = create_use_scenarios_grayscale()

    with open('BCD_Siomai_UseScenarios_Grayscale.drawio', 'w', encoding='utf-8') as f:
        f.write(xml_content)

    print("[OK] Grayscale BCD Siomai Use Scenarios created!")
    print("    File: BCD_Siomai_UseScenarios_Grayscale.drawio")
    print("    Style: Professional grayscale (no colors)")
