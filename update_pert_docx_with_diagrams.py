#!/usr/bin/env python3
"""
Update BCD_Siomai_PERT_ANALYSIS_AND_CPM.docx to embed:
1. High-resolution Integer PERT Table PNG (Zero Decimals)
2. High-resolution Integer CPM Activity-on-Node (AON) Network Diagram PNG (Zero Decimals)
3. Exact mathematical derivations for Section 3.10 with total duration = 24 weeks
"""

import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
import os

def create_complete_pert_docx(output_path):
    doc = Document()
    for s in doc.sections:
        s.top_margin = Inches(1.0)
        s.bottom_margin = Inches(1.0)
        s.left_margin = Inches(1.5)
        s.right_margin = Inches(1.0)
        s.page_width = Inches(8.5)
        s.page_height = Inches(11.0)

    # Base style
    norm = doc.styles['Normal']
    norm.font.name = 'Arial'
    norm.font.size = Pt(11)
    norm.font.color.rgb = RGBColor(0, 0, 0)

    def add_p(text, align=WD_ALIGN_PARAGRAPH.JUSTIFY, bold=False, italic=False, size=11, before=0, after=6):
        p = doc.add_paragraph()
        p.alignment = align
        p.paragraph_format.space_before = Pt(before)
        p.paragraph_format.space_after = Pt(after)
        p.paragraph_format.line_spacing = 1.15
        r = p.add_run(text)
        r.font.name = 'Arial'
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        return p

    def add_h1(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(16)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.font.name = 'Arial'
        r.font.size = Pt(13)
        r.font.bold = True
        r.font.color.rgb = RGBColor(30, 58, 138)
        return p

    def add_h2(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(text)
        r.font.name = 'Arial'
        r.font.size = Pt(11.5)
        r.font.bold = True
        r.font.color.rgb = RGBColor(15, 23, 42)
        return p

    # Institution Header
    add_p("CARLOS HILADO MEMORIAL STATE UNIVERSITY", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=12, before=0, after=2)
    add_p("College of Computer Studies • Bachelor of Science in Information Systems", align=WD_ALIGN_PARAGRAPH.CENTER, size=10.5, before=0, after=2)
    add_p("FOOD CART SALES AND INVENTORY SYSTEM WITH DEMAND FORECASTING AND GEOSPATIAL TRACKING", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=11, before=4, after=2)
    add_p("SECTION 3.10: PROGRAM EVALUATION AND REVIEW TECHNIQUE (PERT) & CRITICAL PATH METHOD (CPM) REPORT", align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, size=12, before=6, after=18)

    # 1. Methodology
    add_h1("1. Project Scheduling Methodology & Three-Point Estimations")
    add_p(
        "To establish a realistic, statistically grounded project completion schedule for the development of the Food Cart Sales and Inventory System "
        "(BCD Siomai), the project development lifecycle was modeled using the Program Evaluation and Review Technique (PERT) integrated with the Critical Path Method (CPM). "
        "Each Work Breakdown Structure (WBS) activity was evaluated by the research team across three duration estimates:\n\n"
        "• Optimistic Duration (a): The minimum possible time required under ideal operating conditions where all technical and field conditions proceed without impediment.\n"
        "• Most Likely Duration (m): The most probable duration required under standard operating conditions with normal development velocity.\n"
        "• Pessimistic Duration (b): The maximum anticipated duration required under unfavorable conditions, accounting for hardware delays, integration bugs, or vendor rescheduling."
    )
    add_p(
        "The PERT Expected Time (TE) and Activity Variance (σ²) are calculated using the standard institutional equations:"
    )
    add_p("• Expected Duration: TE = (a + 4m + b) / 6", bold=True, before=2, after=2)
    add_p("• Activity Variance: σ² = ((b - a) / 6)²", bold=True, before=2, after=2)
    add_p("• Total Float / Slack: Slack = LS - ES = LF - EF", bold=True, before=2, after=6)

    # 2. PERT Table
    add_h1("2. Table P-1: PERT Activity Table & Early/Late Schedule Computations")
    add_p(
        "Table P-1 presents the complete schedule parameters across all ten primary work packages (Tasks A through J). "
        "All values are presented in exact whole weeks (integers) to guarantee 100% coherence with the 24-week project Gantt Chart schedule. "
        "A Forward Pass was performed to determine the Earliest Start (ES) and Earliest Finish (EF) times: "
        "EF = ES + TE, with ES of an activity being the maximum EF of all immediate predecessor activities. "
        "Subsequently, a Backward Pass was performed from the total project completion time (24 weeks) to calculate the Latest Finish (LF) and Latest Start (LS) times: "
        "LS = LF - TE, with LF being the minimum LS of all immediate successor activities. "
        "The Total Float or Slack Time is calculated as Slack = LS - ES = LF - EF. Activities with zero slack (Slack = 0) constitute the Critical Path."
    )

    pert_headers = ["ID", "Activity Description", "Pred.", "a", "m", "b", "TE", "ES", "EF", "LS", "LF", "Slack", "Critical?"]
    pert_col_widths = [450, 2400, 550, 550, 600, 550, 650, 500, 500, 500, 500, 550, 750]
    pert_rows = [
        ["A", "Requirements Elicitation & Field Surveys", "None", "2", "3", "4", "3", "0", "3", "0", "3", "0", "CRITICAL"],
        ["B", "System Architecture & UML Modeling", "A", "1", "2", "3", "2", "3", "5", "3", "5", "0", "CRITICAL"],
        ["C", "Relational Database Design (9 Tables)", "B", "1", "2", "3", "2", "5", "7", "5", "7", "0", "CRITICAL"],
        ["D", "Frontend Dashboard & Mobile POS UI", "C", "3", "4", "5", "4", "7", "11", "13", "17", "6", "Non-Crit."],
        ["E", "Backend REST API & GPS Telemetry", "C", "4", "6", "8", "6", "7", "13", "7", "13", "0", "CRITICAL"],
        ["F", "Leaflet Map & Spatial Quadrant Engine", "E", "2", "3", "4", "3", "13", "16", "14", "17", "1", "Non-Crit."],
        ["G", "3-Day Moving Average & Forecasting", "E", "3", "4", "5", "4", "13", "17", "13", "17", "0", "CRITICAL"],
        ["H", "Full System Integration & Middleware", "D, F, G", "1", "2", "3", "2", "17", "19", "17", "19", "0", "CRITICAL"],
        ["I", "Alpha/Beta Testing & QA Evaluation", "H", "2", "3", "4", "3", "19", "22", "19", "22", "0", "CRITICAL"],
        ["J", "Cloud VPS Deployment & Final Defense", "I", "1", "2", "3", "2", "22", "24", "22", "24", "0", "CRITICAL"]
    ]

    table = doc.add_table(rows=len(pert_rows) + 1, cols=13)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    tblPr = table._tbl.tblPr
    tblBorders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        f'<w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        f'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        f'<w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(tblBorders)

    for i, h in enumerate(pert_headers):
        cell = table.rows[0].cells[i]
        cell.paragraphs[0].text = h
        tcPr = cell._tc.get_or_add_tcPr()
        tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="F1F5F9"/>'))
        for r in cell.paragraphs[0].runs:
            r.font.name = 'Arial'
            r.font.size = Pt(8.5)
            r.font.bold = True

    for r_i, r in enumerate(pert_rows):
        is_crit = (r[-1] == "CRITICAL")
        row = table.rows[r_i + 1]
        for c_i, v in enumerate(r):
            cell = row.cells[c_i]
            cell.paragraphs[0].text = v
            if is_crit:
                tcPr = cell._tc.get_or_add_tcPr()
                tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="FEE2E2"/>'))
            for run in cell.paragraphs[0].runs:
                run.font.name = 'Arial'
                run.font.size = Pt(8.5)
                if is_crit:
                    run.font.bold = True

    # 3. High-Resolution Table Graphic
    add_h2("Figure P-1: Formatted PERT Analysis Table Graphic")
    table_img_path = r"c:\Prompt-Proto\Siomai_Files\BCD_Siomai_PERT_Table.png"
    if os.path.exists(table_img_path):
        doc.add_picture(table_img_path, width=Inches(6.0))
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p_cap.add_run("Figure P-1. High-Resolution PERT Table with Integer Weeks and Critical Path Designations")
        r.font.size = Pt(9.5)
        r.font.italic = True

    # 4. Critical Path Network Diagram (AON)
    add_h1("3. Activity-on-Node (AON) Critical Path Network Diagram")
    add_p(
        "Figure P-2 illustrates the Activity-on-Node (AON) network representation of the project. "
        "Each activity node is structured into the classical six-field project management matrix displaying Early Start (top-left), "
        "Expected Duration (top-middle), Early Finish (top-right), Activity Identifier and Name (middle row), "
        "Late Start (bottom-left), Total Float/Slack (bottom-middle), and Late Finish (bottom-right).\n\n"
        "The Critical Path is demarcated by the continuous red sequence: A → B → C → E → G → H → I → J, with a total duration of exactly 24 weeks. "
        "Activities D (Frontend Dashboard, Slack = 6 weeks) and F (Leaflet Map Integration, Slack = 1 week) possess positive float, "
        "indicating that delays within their respective slack allowances will not extend the overall project delivery timeline."
    )

    aon_img_path = r"c:\Prompt-Proto\Siomai_Files\BCD_Siomai_PERT_CPM_AON_Network.png"
    if os.path.exists(aon_img_path):
        doc.add_picture(aon_img_path, width=Inches(6.0))
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p_cap.add_run("Figure P-2. Activity-on-Node (AON) CPM Critical Path Network Diagram (6-Field Node Matrix, 24-Week Schedule)")
        r.font.size = Pt(9.5)
        r.font.italic = True

    # 5. Statistical Risk Analysis
    add_h1("4. Statistical Risk & On-Time Completion Probability Analysis")
    add_p(
        "Because individual activity durations are random variables following Beta distributions, the total project duration along the critical path "
        "is approximately normally distributed by the Central Limit Theorem. The parameters of the project completion distribution are:\n\n"
        "• Total Expected Critical Path Duration: TCP = 3 + 2 + 2 + 6 + 4 + 2 + 3 + 2 = 24 Weeks (~6 Months / 1 Academic Semester)\n"
        "• Activity Variances: σ²(A)=1/9, σ²(B)=1/9, σ²(C)=1/9, σ²(E)=4/9, σ²(G)=1/9, σ²(H)=1/9, σ²(I)=1/9, σ²(J)=1/9\n"
        "• Total Critical Path Variance: σ²total = 7 × (1/9) + (4/9) = 11/9 ≈ 1.22\n"
        "• Project Standard Deviation: σtotal = √1.22 ≈ 1.10 Weeks"
    )
    add_p(
        "To determine the statistical probability of completing the capstone within a scheduled defense deadline of T = 26 weeks (incorporating a 2-week buffer), "
        "the standard normal Z-statistic is calculated as:\n\n"
        "Z = (T - TCP) / σtotal = (26 - 24) / 1.10 = +2.00 / 1.10 = +1.82"
    )
    add_p(
        "Referring to the cumulative standard normal distribution table, P(Z ≤ 1.82) = 0.9656 (96.56%). "
        "This indicates a high 96.56% statistical probability of completing and defending the capstone on or before Week 26. "
        "Furthermore, because non-critical activities (such as developing Task D in parallel with Task E during Weeks 7 to 13) possess up to 6 weeks of slack, "
        "frontend development delays will not impact the primary backend and forecasting deployment pathway."
    )

    doc.save(output_path)
    print(f"Generated Complete PERT DOCX: {output_path}")

if __name__ == "__main__":
    create_complete_pert_docx(r"c:\Prompt-Proto\Siomai_Files\BCD_Siomai_PERT_ANALYSIS_AND_CPM.docx")
