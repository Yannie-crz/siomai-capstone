import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def create_minutes_doc():
    doc = docx.Document()
    out_path = r'c:\Prompt-Proto\Siomai_Files\MINUTES-OF-PREORAL-DEFENSE.docx'

    for section in doc.sections:
        section.page_width = Inches(8.5)
        section.page_height = Inches(13.0)  # Folio / Legal
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # University Header
    p_uni = doc.add_paragraph()
    p_uni.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_uni.paragraph_format.space_before = Pt(0)
    p_uni.paragraph_format.space_after = Pt(1)
    r_uni = p_uni.add_run("Carlos Hilado Memorial State University")
    r_uni.font.name = "Arial"
    r_uni.font.size = Pt(14)
    r_uni.font.color.rgb = RGBColor(16, 76, 151)
    r_uni.bold = True

    p_camp = doc.add_paragraph()
    p_camp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_camp.paragraph_format.space_before = Pt(0)
    p_camp.paragraph_format.space_after = Pt(1)
    r_camp = p_camp.add_run("Alijis Campus • Binalbagan Campus • Fortune Towne Campus • Talisay (Main) Campus")
    r_camp.font.name = "Arial"
    r_camp.font.size = Pt(8.5)
    r_camp.font.color.rgb = RGBColor(60, 60, 60)

    p_vis = doc.add_paragraph()
    p_vis.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_vis.paragraph_format.space_before = Pt(0)
    p_vis.paragraph_format.space_after = Pt(1)
    r_vis = p_vis.add_run("A leading GREEN institution of higher learning in the global community by 2030")
    r_vis.font.name = "Arial"
    r_vis.font.size = Pt(8.5)
    r_vis.font.color.rgb = RGBColor(34, 139, 34)

    p_vis2 = doc.add_paragraph()
    p_vis2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_vis2.paragraph_format.space_before = Pt(0)
    p_vis2.paragraph_format.space_after = Pt(4)
    r_vis2 = p_vis2.add_run("(Good governance, Research-oriented, Extension-driven, Education for Sustainable Development, and Nation-building)")
    r_vis2.font.name = "Arial"
    r_vis2.font.size = Pt(7.5)
    r_vis2.font.color.rgb = RGBColor(90, 90, 90)

    # Green bar
    p_bar = doc.add_paragraph()
    p_bar.paragraph_format.space_before = Pt(0)
    p_bar.paragraph_format.space_after = Pt(4)
    r_bar = p_bar.add_run("―" * 65)
    r_bar.font.name = "Arial"
    r_bar.font.size = Pt(10)
    r_bar.font.color.rgb = RGBColor(34, 139, 34)
    r_bar.bold = True

    p_coll = doc.add_paragraph()
    p_coll.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_coll.paragraph_format.space_before = Pt(0)
    p_coll.paragraph_format.space_after = Pt(2)
    r_coll = p_coll.add_run("College of Computer Studies")
    r_coll.font.name = "Arial"
    r_coll.font.size = Pt(12)
    r_coll.font.color.rgb = RGBColor(120, 140, 120)

    p_min = doc.add_paragraph()
    p_min.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_min.paragraph_format.space_before = Pt(2)
    p_min.paragraph_format.space_after = Pt(2)
    r_min = p_min.add_run("MINUTES OF THE CAPSTONE PROJECT PREORAL DEFENSE")
    r_min.font.name = "Arial"
    r_min.font.size = Pt(11)
    r_min.bold = True

    p_bsis = doc.add_paragraph()
    p_bsis.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_bsis.paragraph_format.space_before = Pt(0)
    p_bsis.paragraph_format.space_after = Pt(8)
    r_bsis = p_bsis.add_run("BS INFORMATION SYSTEMS")
    r_bsis.font.name = "Arial"
    r_bsis.font.size = Pt(10.5)
    r_bsis.bold = True

    # Main Single Table matching photo
    tbl = doc.add_table(rows=4, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    col_w = Inches(6.5)

    # Helper for borders
    def style_cell(cell):
        cell.width = col_w
        tcPr = cell._tc.get_or_add_tcPr()
        tcMar = OxmlElement('w:tcMar')
        for m, val in [('top', 80), ('bottom', 80), ('left', 120), ('right', 120)]:
            node = OxmlElement(f'w:{m}')
            node.set(qn('w:w'), str(val))
            node.set(qn('w:type'), 'dxa')
            tcMar.append(node)
        tcPr.append(tcMar)

    # Row 0: Title
    c0 = tbl.rows[0].cells[0]
    style_cell(c0)
    p = c0.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("CAPSTONE PROJECT TITLE: FOOD CART SALES AND INVENTORY SYSTEM WITH GEOSPACIAL LOCATION TRACKING AND SALES DEMAND FORECASTING")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True

    # Row 1: Proponents
    c1 = tbl.rows[1].cells[0]
    style_cell(c1)
    p = c1.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("PROPONENTS:")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True
    
    for prop in [
        "1.  BRETAÑA, MIA ALLYSA (Project Manager)",
        "2.  CRUZ, EDREI JOSH (Programmer)",
        "3.  HUEVOS, NEIL IAN G (Systems Analyst)"
    ]:
        pp = c1.add_paragraph()
        pp.paragraph_format.space_before = Pt(0)
        pp.paragraph_format.space_after = Pt(1)
        r = pp.add_run(prop)
        r.font.name = "Arial"
        r.font.size = Pt(9.5)
        r.bold = True

    # Row 2: Adviser
    c2 = tbl.rows[2].cells[0]
    style_cell(c2)
    p = c2.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("ADVISER: JOSE LEO G. REDOBLO, PhD")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True

    # Row 3: Comments/Suggestions/Recommendations
    c3 = tbl.rows[3].cells[0]
    style_cell(c3)
    p = c3.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("COMMENTS/SUGGESTIONS/RECOMMENDATIONS:")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True

    p = c3.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("Documentation")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    p = c3.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("System Revision")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)

    sections = [
        ("INVENTORY", [
            "Add the manufacturing date and expiration/best before date in inventory",
            "Inventory is only for siomai, add-ons,and other products.",
            "Add a tracking feature to monitor the date when siomai or other products are released.",
            "Remove the delete button (It should be deactivated or activated)",
            "Makita kung ano nga product ang lapit nalang ma expire."
        ]),
        ("SALES", [
            "Add sales tracking for individual carts.",
            "Lain ang sales of siomai."
        ]),
        ("CART DISPATCH", [
            "May sold per pack and may sold per pieces",
            "Separate the condiments and toothpicks from the siomai/product items.",
            "Display the timestamp of cart dispatch and indicate the number of items dispatched.",
            "Add a tracking feature to monitor how many times siomai has been dispatched.",
            "Add a dispatch history and display the remaining number of siomai.",
            "Makita kung sa ano nga cart ang na distributan sang per pack of siomai."
        ]),
        ("CART DISPATCH MANAGEMENT", [
            "Ask if may mabilin ano ila process."
        ]),
        ("FORECASTING", [
            "There is 3 possible outcomes (Maintain, Increase by 10%, or Decrease) based on the previous data."
        ])
    ]

    for sec_title, bullets in sections:
        p_sec = c3.add_paragraph()
        p_sec.paragraph_format.space_before = Pt(4)
        p_sec.paragraph_format.space_after = Pt(1)
        r_sec = p_sec.add_run(sec_title)
        r_sec.font.name = "Arial"
        r_sec.font.size = Pt(9.5)
        r_sec.bold = True

        for b in bullets:
            p_b = c3.add_paragraph()
            p_b.paragraph_format.space_before = Pt(0)
            p_b.paragraph_format.space_after = Pt(1)
            p_b.paragraph_format.left_indent = Inches(0.2)
            r_b = p_b.add_run(f"-    {b}")
            r_b.font.name = "Arial"
            r_b.font.size = Pt(9.0)

    # Signatories Section below table
    p_sp = doc.add_paragraph()
    p_sp.paragraph_format.space_before = Pt(14)
    p_sp.paragraph_format.space_after = Pt(4)

    # Approved:
    p_app = doc.add_paragraph()
    p_app.paragraph_format.space_before = Pt(0)
    p_app.paragraph_format.space_after = Pt(8)
    r_app = p_app.add_run("Approved:")
    r_app.font.name = "Arial"
    r_app.font.size = Pt(9.5)

    sig_tbl = doc.add_table(rows=2, cols=3)
    sig_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    sig_tbl.autofit = False

    # Chairman
    c = sig_tbl.rows[0].cells[0]
    p = c.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("DANES P. TUMABING, MIT")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True
    p2 = c.add_paragraph()
    p2.paragraph_format.space_before = Pt(0)
    p2.paragraph_format.space_after = Pt(0)
    r2 = p2.add_run("Chairman")
    r2.font.name = "Arial"
    r2.font.size = Pt(9.0)

    # Member 1
    c = sig_tbl.rows[0].cells[1]
    p = c.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("CHARWIN PADILLA, MIT")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True
    p2 = c.add_paragraph()
    p2.paragraph_format.space_before = Pt(0)
    p2.paragraph_format.space_after = Pt(0)
    r2 = p2.add_run("Member")
    r2.font.name = "Arial"
    r2.font.size = Pt(9.0)

    # Member 2
    c = sig_tbl.rows[0].cells[2]
    p = c.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("FEBE JOY CORUGDA")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True
    p2 = c.add_paragraph()
    p2.paragraph_format.space_before = Pt(0)
    p2.paragraph_format.space_after = Pt(0)
    r2 = p2.add_run("Member")
    r2.font.name = "Arial"
    r2.font.size = Pt(9.0)

    # Prepared By and Noted
    p_sp2 = doc.add_paragraph()
    p_sp2.paragraph_format.space_before = Pt(16)
    p_sp2.paragraph_format.space_after = Pt(0)

    bot_tbl = doc.add_table(rows=1, cols=2)
    bot_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    bot_tbl.autofit = False

    c_left = bot_tbl.rows[0].cells[0]
    c_left.width = Inches(3.25)
    p = c_left.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("Prepared By:")
    r.font.name = "Arial"
    r.font.size = Pt(9.0)
    
    p = c_left.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("Kyla May G. Bronola")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True
    
    p = c_left.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run("Date:   JUN 05 2026")
    r.font.name = "Arial"
    r.font.size = Pt(9.5)
    r.bold = True

    c_right = bot_tbl.rows[0].cells[1]
    c_right.width = Inches(3.25)
    p = c_right.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("Noted:")
    r.font.name = "Arial"
    r.font.size = Pt(9.0)

    p = c_right.add_paragraph()
    p.paragraph_format.space_before = Pt(24)
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run("ISCAP1 Instructor Signature Over Printed Name")
    r.font.name = "Arial"
    r.font.size = Pt(9.0)

    # University Footer
    p_foot_bar = doc.add_paragraph()
    p_foot_bar.paragraph_format.space_before = Pt(16)
    p_foot_bar.paragraph_format.space_after = Pt(2)
    r = p_foot_bar.add_run("―" * 65)
    r.font.name = "Arial"
    r.font.size = Pt(10)
    r.font.color.rgb = RGBColor(34, 139, 34)

    p_finfo = doc.add_paragraph()
    p_finfo.paragraph_format.space_before = Pt(0)
    p_finfo.paragraph_format.space_after = Pt(1)
    r = p_finfo.add_run("college.computerstudies@chmsc.edu.ph   |   (034) 434 8148   |   chmsc.edu.ph")
    r.font.name = "Arial"
    r.font.size = Pt(8.0)
    r.font.color.rgb = RGBColor(90, 90, 90)

    p_tag = doc.add_paragraph()
    p_tag.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_tag.paragraph_format.space_before = Pt(0)
    p_tag.paragraph_format.space_after = Pt(0)
    r_tag = p_tag.add_run("GREEN CHMSU ExCELSIOR!")
    r_tag.font.name = "Arial"
    r_tag.font.size = Pt(11)
    r_tag.font.color.rgb = RGBColor(34, 139, 34)
    r_tag.bold = True
    r_tag.italic = True

    p_core = doc.add_paragraph()
    p_core.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_core.paragraph_format.space_before = Pt(0)
    p_core.paragraph_format.space_after = Pt(0)
    r_core = p_core.add_run("Excellence • Compassion • Environmentalism • Love of Country • Social Responsibility • Integrity • Openness • Resilience")
    r_core.font.name = "Arial"
    r_core.font.size = Pt(7.0)
    r_core.font.color.rgb = RGBColor(110, 110, 110)

    doc.save(out_path)
    print(f"Successfully generated Minutes docx at: {out_path}")

if __name__ == "__main__":
    create_minutes_doc()
