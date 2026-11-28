from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

NAVY = RGBColor(0x1F, 0x3A, 0x5F)
GOLD = RGBColor(0xA6, 0x84, 0x4E)
GREY = RGBColor(0x55, 0x5B, 0x66)
FONT = "Georgia"

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.top_margin = sec.bottom_margin = Cm(1.5)
sec.left_margin = sec.right_margin = Cm(1.6)

st = doc.styles["Normal"]
st.font.name = FONT
st.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
st.font.size = Pt(11)
st.paragraph_format.space_after = Pt(0)


def borders(cell, spec):
    tcPr = cell._tc.get_or_add_tcPr()
    b = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        e = OxmlElement(f"w:{side}")
        val, sz, color = spec.get(side, ("nil", 0, "FFFFFF"))
        e.set(qn("w:val"), val); e.set(qn("w:sz"), str(sz)); e.set(qn("w:color"), color)
        b.append(e)
    tcPr.append(b)


def margins(cell, top, bottom, left, right):
    tcPr = cell._tc.get_or_add_tcPr()
    m = OxmlElement("w:tcMar")
    for k, v in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        e = OxmlElement(f"w:{k}"); e.set(qn("w:w"), str(int(v * 567))); e.set(qn("w:type"), "dxa")
        m.append(e)
    tcPr.append(m)


def rule(p, color="A6844E", sz=8):
    pPr = p._p.get_or_add_pPr()
    pb = OxmlElement("w:pBdr"); bt = OxmlElement("w:bottom")
    bt.set(qn("w:val"), "single"); bt.set(qn("w:sz"), str(sz)); bt.set(qn("w:color"), color); bt.set(qn("w:space"), "1")
    pb.append(bt); pPr.append(pb)


def para(container, align=WD_ALIGN_PARAGRAPH.CENTER, before=0, after=0, line=None, first=False):
    p = container.paragraphs[0] if first else container.add_paragraph()
    p.alignment = align
    pf = p.paragraph_format
    pf.space_before, pf.space_after = Pt(before), Pt(after)
    if line: pf.line_spacing = line
    return p


def run(p, text, size=11, bold=False, italic=False, color=None, caps=False, spacing=None):
    r = p.add_run(text)
    r.font.name = FONT; r.font.size = Pt(size); r.bold = bold; r.italic = italic
    if color: r.font.color.rgb = color
    if caps: r.font.all_caps = True
    if spacing:
        sp = OxmlElement("w:spacing"); sp.set(qn("w:val"), str(spacing)); r._r.get_or_add_rPr().append(sp)
    return r


# ---------- Marco exterior (tabla 1x1 con doble borde) ----------
frame = doc.add_table(rows=1, cols=1)
frame.alignment = WD_TABLE_ALIGNMENT.CENTER
fc = frame.cell(0, 0)
fc.width = Cm(17.8)
borders(fc, {s: ("double", 18, "1F3A5F") for s in ("top", "left", "bottom", "right")})
margins(fc, 0.9, 0.7, 1.4, 1.4)
frame.rows[0].height = Cm(26.4); frame.rows[0].height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST

# Espacio para logo
logo = fc.add_table(rows=1, cols=1); logo.alignment = WD_TABLE_ALIGNMENT.CENTER
lc = logo.cell(0, 0); lc.width = Cm(3.2)
logo.rows[0].height = Cm(2.8); logo.rows[0].height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
lc.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
borders(lc, {s: ("dotted", 6, "A6844E") for s in ("top", "left", "bottom", "right")})
run(para(lc, first=True), "LOGO", 9, color=GOLD, spacing=40)
fc.paragraphs[0].paragraph_format.space_after = Pt(0)

# Encabezado
p = para(fc, before=10); run(p, "Unidad Educativa Particular", 12, italic=True, color=GREY)
p = para(fc, before=2); run(p, "Horizonte del Saber", 24, bold=True, color=NAVY, caps=True, spacing=30)
p = para(fc, before=4); run(p, "Educación General Básica y Bachillerato General Unificado", 9.5, color=GREY)
p = para(fc, before=1); run(p, "Código AMIE 00H00000  ·  Distrito Educativo 00D00  ·  Quito – Ecuador", 9, color=GREY)
p = para(fc, before=8, after=0); rule(p, sz=12)

# Título (editable para otros tipos de certificado)
p = para(fc, before=26); run(p, "CERTIFICADO DE MATRÍCULA", 22, bold=True, color=NAVY, spacing=40)
p = para(fc, before=4, after=22); run(p, "Año lectivo vigente", 10, italic=True, color=GOLD)

# Cuerpo
J = WD_ALIGN_PARAGRAPH.JUSTIFY
p = para(fc, J, line=1.5, after=10)
run(p, "La autoridad que suscribe, en calidad de Rector(a) de la Unidad Educativa Particular "
       "«Horizonte del Saber», en uso de las atribuciones que le confiere la Ley Orgánica de "
       "Educación Intercultural y su Reglamento General,", 11.5)
p = para(fc, before=6, after=12); run(p, "C E R T I F I C A", 13, bold=True, color=NAVY)

p = para(fc, J, line=1.5, after=10)
run(p, "Que el/la estudiante ", 11.5)
run(p, "{{NOMBRE}}", 11.5, bold=True)
run(p, ", portador(a) de la cédula de ciudadanía N.º ", 11.5)
run(p, "{{CEDULA}}", 11.5, bold=True)
run(p, ", se encuentra legalmente matriculado(a) en ", 11.5)
run(p, "{{CURSO}}", 11.5, bold=True)
run(p, " de esta institución, conforme consta en los registros académicos y en la documentación que reposa en la Secretaría General del plantel.", 11.5)

p = para(fc, J, line=1.5, after=10)
run(p, "El presente certificado de ", 11.5)
run(p, "{{TIPO}}", 11.5, bold=True)
run(p, " se emite a petición de la parte interesada. Es todo cuanto puedo certificar en honor a la verdad, facultando al/a la interesado(a) "
       "hacer uso del presente documento para los fines que estime convenientes.", 11.5)

p = para(fc, WD_ALIGN_PARAGRAPH.RIGHT, before=8, after=30)
run(p, "Quito, ", 11.5); run(p, "{{FECHA}}", 11.5)

# Bloque de validación: sello | firma | QR
blk = fc.add_table(rows=1, cols=3); blk.alignment = WD_TABLE_ALIGNMENT.CENTER
widths = (Cm(4.4), Cm(6.2), Cm(4.4))
for c, w in zip(blk.rows[0].cells, widths):
    c.width = w; c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.BOTTOM
blk.rows[0].height = Cm(4.6); blk.rows[0].height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
sello, firma, qr = blk.rows[0].cells

# Sello
s = sello.add_table(rows=1, cols=1); s.alignment = WD_TABLE_ALIGNMENT.CENTER
sc = s.cell(0, 0); sc.width = Cm(3.6); sc.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
s.rows[0].height = Cm(3.6); s.rows[0].height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
borders(sc, {k: ("dashed", 6, "9AA3AE") for k in ("top", "left", "bottom", "right")})
run(para(sc, first=True), "Sello", 9, italic=True, color=GREY)
run(para(sc), "institucional", 9, italic=True, color=GREY)
sello.paragraphs[0].paragraph_format.space_after = Pt(0)

# Firma
p = para(firma, first=True)
p = para(firma, before=40); rule(p, "1F3A5F", 6); run(p, " ", 4)
p = para(firma, before=4); run(p, "Nombre de la Autoridad", 11, bold=True, color=NAVY)
p = para(firma, before=1); run(p, "RECTOR(A)", 9.5, color=GREY, spacing=30)

# QR
q = qr.add_table(rows=1, cols=1); q.alignment = WD_TABLE_ALIGNMENT.CENTER
qc = q.cell(0, 0); qc.width = Cm(3.6); qc.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
q.rows[0].height = Cm(3.6); q.rows[0].height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
borders(qc, {k: ("single", 6, "1F3A5F") for k in ("top", "left", "bottom", "right")})
run(para(qc, first=True), "{{QR}}", 10, color=NAVY)
p = para(qr, before=3); run(p, "Escanee para verificar", 8, italic=True, color=GREY)
qr.paragraphs[0].paragraph_format.space_after = Pt(0)

# Pie con código
p = para(fc, before=26); rule(p, sz=4)
p = para(fc, before=6)
run(p, "Código de verificación: ", 8.5, color=GREY); run(p, "{{CODIGO}}", 8.5, bold=True, color=NAVY)
p = para(fc, before=2)
run(p, "La autenticidad de este documento puede comprobarse mediante el código QR o el código de verificación.", 7.5, italic=True, color=GREY)

doc.save("Plantilla_Certificado.docx")
print("saved")
