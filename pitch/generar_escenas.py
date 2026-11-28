"""Genera las 8 escenas del video del pitch (SVG 1920x1080) para importarlas en Jitter.

Tiempos sobre el video (0:00 = 0:45 del guion):
  1 WhatsApp familia        0-13 s
  2 Telegram asesor        13-22 s
  3 Alerta y recordatorio  22-34 s
  4 Documentos por chat    34-47 s
  5 Secretaría aprueba     47-56 s
  6 Asistente              56-68 s
  7 Certificado            68-80 s
  8 Verificación del QR    80-90 s

Cada mensaje es un <g id="..."> para animarlo por separado en Jitter.
Uso: python generar_escenas.py  (escribe en pitch/escenas/)
"""
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).parent / "escenas"
OUT.mkdir(exist_ok=True)

W, H = 1920, 1080
FONT = "Arial, Helvetica, sans-serif"
MORADO = "#5B3DF5"
TINTA = "#111827"
GRIS = "#6B7280"

# Teléfono: esquina superior izquierda y tamaño
PX, PY, PW, PH = 1010, 40, 560, 1000
SX, SY, SW, SH = PX + 18, PY + 18, PW - 36, PH - 36  # pantalla


def wrap(texto, ancho_px, size):
    """Corta el texto en líneas según un ancho aproximado de caracteres."""
    max_c = max(8, int(ancho_px / (size * 0.52)))
    lineas = []
    for parrafo in texto.split("\n"):
        actual = ""
        for palabra in parrafo.split(" "):
            prueba = (actual + " " + palabra).strip()
            if len(prueba) > max_c and actual:
                lineas.append(actual)
                actual = palabra
            else:
                actual = prueba
        lineas.append(actual)
    return lineas


def text_lines(x, y, lineas, size, color, weight="normal", lh=1.3, anchor="start"):
    out = []
    for i, l in enumerate(lineas):
        out.append(
            f'<text x="{x}" y="{y + i * size * lh:.1f}" font-family="{FONT}" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{escape(l)}</text>'
        )
    return "".join(out)


def titulo(num, linea1, linea2, detalle):
    return (
        '<g id="titulo">'
        f'<rect x="120" y="300" width="84" height="84" rx="22" fill="{MORADO}"/>'
        f'<text x="162" y="358" font-family="{FONT}" font-size="44" font-weight="bold" fill="#fff" text-anchor="middle">{num}</text>'
        + text_lines(120, 480, [linea1, linea2], 64, TINTA, "bold", 1.15)
        + text_lines(120, 640, wrap(detalle, 760, 30), 30, GRIS, "normal", 1.4)
        + "</g>"
    )


def marca():
    return (
        '<g id="marca">'
        f'<rect x="120" y="96" width="44" height="44" rx="12" fill="{MORADO}"/>'
        f'<text x="142" y="127" font-family="{FONT}" font-size="24" font-weight="bold" fill="#fff" text-anchor="middle">LS</text>'
        f'<text x="180" y="129" font-family="{FONT}" font-size="30" font-weight="bold" fill="{TINTA}">La Secre</text>'
        "</g>"
    )


def telefono(app):
    """Marco del teléfono, cabecera de la app y fondo del chat."""
    if app == "wa":
        cab, fondo, nombre, sub = "#075E54", "#ECE5DD", "U.E. Horizonte", "en línea"
    elif app == "tg":
        cab, fondo, nombre, sub = "#517DA2", "#DCE8F3", "La Secre · Admisiones", "bot"
    elif app == "tgrag":
        cab, fondo, nombre, sub = "#517DA2", "#DCE8F3", "Asistente de secretaría", "bot"
    else:
        cab, fondo, nombre, sub = "#FFFFFF", "#F3F4F6", "", ""
    s = [
        '<g id="telefono">',
        f'<rect x="{PX}" y="{PY}" width="{PW}" height="{PH}" rx="64" fill="#0B0B0F"/>',
        f'<rect x="{SX}" y="{SY}" width="{SW}" height="{SH}" rx="48" fill="{fondo}"/>',
    ]
    if nombre:
        s += [
            f'<path d="M{SX} {SY + 48} a48 48 0 0 1 48 -48 h{SW - 96} a48 48 0 0 1 48 48 v84 h-{SW} z" fill="{cab}"/>',
            f'<circle cx="{SX + 52}" cy="{SY + 92}" r="24" fill="#ffffff" opacity="0.25"/>',
            f'<text x="{SX + 90}" y="{SY + 88}" font-family="{FONT}" font-size="22" font-weight="bold" fill="#fff">{escape(nombre)}</text>',
            f'<text x="{SX + 90}" y="{SY + 114}" font-family="{FONT}" font-size="17" fill="#fff" opacity="0.8">{sub}</text>',
        ]
    s += [f'<rect x="{PX + PW / 2 - 60}" y="{PY + 30}" width="120" height="30" rx="15" fill="#0B0B0F"/>', "</g>"]
    return "".join(s)


class Chat:
    """Va apilando burbujas dentro de la pantalla del teléfono."""

    def __init__(self, app, y0=None):
        self.app = app
        self.y = y0 if y0 is not None else SY + 160
        self.parts = []
        self.n = 0

    def burbuja(self, texto, sale, hora="21:04", size=22, botones=None, id_=None, color=None, ancho=None):
        self.n += 1
        id_ = id_ or f"mensaje{self.n}"
        ancho = ancho or SW * 0.78
        lineas = wrap(texto, ancho - 36, size)
        alto = len(lineas) * size * 1.32 + 44
        if sale:
            x = SX + SW - ancho - 16
            fill = color or ("#DCF8C6" if self.app == "wa" else "#EFFDDE")
        else:
            x = SX + 16
            fill = color or "#FFFFFF"
        g = [f'<g id="{id_}">',
             f'<rect x="{x:.0f}" y="{self.y:.0f}" width="{ancho:.0f}" height="{alto:.0f}" rx="16" fill="{fill}"/>',
             text_lines(x + 18, self.y + 30, lineas, size, TINTA),
             f'<text x="{x + ancho - 14:.0f}" y="{self.y + alto - 12:.0f}" font-family="{FONT}" font-size="13" fill="{GRIS}" text-anchor="end">{hora}</text>']
        self.y += alto + 8
        if botones:
            bw = (ancho - 8 * (len(botones) - 1)) / len(botones)
            for i, b in enumerate(botones):
                bx = x + i * (bw + 8)
                g.append(f'<rect x="{bx:.0f}" y="{self.y:.0f}" width="{bw:.0f}" height="46" rx="12" fill="#FFFFFF" opacity="0.92"/>')
                g.append(f'<text x="{bx + bw / 2:.0f}" y="{self.y + 30:.0f}" font-family="{FONT}" font-size="19" font-weight="bold" fill="#3A6D99" text-anchor="middle">{escape(b)}</text>')
            self.boton = (x + bw / 2, self.y + 23)
            self.y += 54
        g.append("</g>")
        self.parts.append("".join(g))
        self.y += 10
        return self

    def foto(self, etiqueta, borrosa, hora, id_):
        self.n += 1
        ancho, alto = SW * 0.6, 190
        x = SX + SW - ancho - 16
        g = [f'<g id="{id_}">',
             f'<rect x="{x:.0f}" y="{self.y:.0f}" width="{ancho:.0f}" height="{alto + 16:.0f}" rx="16" fill="#DCF8C6"/>',
             f'<rect x="{x + 8:.0f}" y="{self.y + 8:.0f}" width="{ancho - 16:.0f}" height="{alto - 30:.0f}" rx="10" fill="#C9D6E3"/>']
        # "cédula": bandas y foto
        cx, cy = x + 24, self.y + 26
        op = "0.35" if borrosa else "1"
        g.append(f'<g opacity="{op}"><rect x="{cx:.0f}" y="{cy:.0f}" width="62" height="78" rx="6" fill="#8FA3B8"/>'
                 f'<rect x="{cx + 78:.0f}" y="{cy + 6:.0f}" width="{ancho - 140:.0f}" height="12" rx="6" fill="#6B7F94"/>'
                 f'<rect x="{cx + 78:.0f}" y="{cy + 30:.0f}" width="{ancho - 170:.0f}" height="12" rx="6" fill="#6B7F94"/>'
                 f'<rect x="{cx + 78:.0f}" y="{cy + 54:.0f}" width="{ancho - 200:.0f}" height="12" rx="6" fill="#6B7F94"/></g>')
        if borrosa:
            g.append(f'<text x="{x + ancho / 2:.0f}" y="{cy + 112:.0f}" font-family="{FONT}" font-size="15" fill="#B91C1C" text-anchor="middle">foto borrosa</text>')
        g.append(f'<text x="{x + 18:.0f}" y="{self.y + alto:.0f}" font-family="{FONT}" font-size="16" fill="{TINTA}">{escape(etiqueta)}</text>')
        g.append(f'<text x="{x + ancho - 14:.0f}" y="{self.y + alto:.0f}" font-family="{FONT}" font-size="13" fill="{GRIS}" text-anchor="end">{hora}</text>')
        g.append("</g>")
        self.parts.append("".join(g))
        self.y += alto + 26
        return self

    def nota(self, texto, id_, color="#FFFFFF", fg=GRIS):
        lineas = wrap(texto, SW - 120, 18)
        alto = len(lineas) * 24 + 20
        g = (f'<g id="{id_}"><rect x="{SX + 50}" y="{self.y:.0f}" width="{SW - 100}" height="{alto}" rx="12" fill="{color}" opacity="0.9"/>'
             + text_lines(SX + SW / 2, self.y + 27, lineas, 18, fg, "bold", 1.3, "middle") + "</g>")
        self.parts.append(g)
        self.y += alto + 14
        return self

    def svg(self):
        return "".join(self.parts)


def tap(x, y, id_="toque"):
    return (f'<g id="{id_}"><circle cx="{x}" cy="{y}" r="34" fill="{MORADO}" opacity="0.25"/>'
            f'<circle cx="{x}" cy="{y}" r="14" fill="{MORADO}" opacity="0.8"/></g>')


def doc(nombre, cuerpo):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
           f'<rect id="fondo" width="{W}" height="{H}" fill="#F7F5FF"/>'
           f'<circle id="decoracion" cx="1700" cy="980" r="420" fill="{MORADO}" opacity="0.07"/>'
           + marca() + cuerpo + "</svg>")
    (OUT / nombre).write_text(svg, encoding="utf-8")


# 1. La familia escribe por WhatsApp
c = Chat("wa")
c.burbuja("Hola, buenas noches. Quiero información para mi hijo Diego, que pasa a 8vo.", False, "21:03")
c.burbuja("¡Hola! Gracias por escribir a la U.E. Horizonte. Para 8vo de EGB la matrícula es USD 220 y la pensión USD 265. ¿Me dices tu nombre y en qué sector vives?", True, "21:03")
c.burbuja("Carolina Carrera, vivo en Cumbayá.", False, "21:04")
c.burbuja("Gracias, Carolina. Un asesor te contactará pronto. Ya puedes enviar los documentos por aquí mismo.", True, "21:04")
doc("01_whatsapp_familia.svg",
    titulo(1, "La familia escribe", "a las nueve de la noche",
           "La Secre responde en segundos con la información del nivel y pide los datos que faltan.")
    + telefono("wa") + c.svg())

# 2. El asesor recibe el aviso en Telegram
c = Chat("tg")
c.burbuja("Nuevo interesado para Andrea Salazar\n\nCarolina Carrera\n+593 99 000 1016\nDiego, 8vo EGB\nCumbayá\n\nContáctalo y luego toca el botón.",
          False, "21:04", botones=["Ya lo contacté", "Agendar pago"], id_="aviso_asesor")
c.nota("Contactado por Andrea el 28/11 21:10", "contactado", "#D1FAE5", "#065F46")
doc("02_telegram_asesor.svg",
    titulo(2, "El asesor recibe", "el aviso al instante",
           "Asignación por turnos. Un toque en Telegram registra que ya habló con la familia.")
    + telefono("tg") + c.svg() + tap(*map(int, c.boton)))

# 3. Alerta y recordatorios
c = Chat("tg")
c.burbuja("Nadie contactó a este interesado en 3 h\n\nCarolina Carrera\nDiego, 8vo EGB\nAsesor asignado: Jorge Villacís\n\nAsegúrate de que alguien la llame hoy.",
          False, "09:00", id_="alerta_coordinador", color="#FEF3C7")
c.nota("Si la familia no contesta...", "separador")
c.burbuja("Recordatorio enviado por WhatsApp a Carolina (1 de 2): «¿Pudiste revisar la información? Te ayudamos con los documentos.»",
          False, "día 2", id_="recordatorio", color="#DCF8C6")
doc("03_alerta_recordatorios.svg",
    titulo(3, "Nadie se queda", "sin respuesta",
           "Si en 3 horas nadie la contacta, el coordinador recibe una alerta. Los recordatorios a la familia salen solos a los 2 y 4 días.")
    + telefono("tg") + c.svg()
    + '<g id="reloj"><rect x="1600" y="180" width="200" height="86" rx="43" fill="#F59E0B"/>'
      f'<text x="1700" y="236" font-family="{FONT}" font-size="38" font-weight="bold" fill="#fff" text-anchor="middle">3 h</text></g>')

# 4. Documentos por el chat
c = Chat("wa")
c.foto("Cédula del estudiante", True, "10:12", "foto_borrosa")
c.burbuja("La cédula está borrosa: no se lee el número. ¿Puedes enviar otra foto con buena luz?", True, "10:12", id_="ia_pide_otra", color="#FFFFFF")
c.foto("Cédula del estudiante", False, "10:14", "foto_nitida")
c.burbuja("Cédula verificada.\nExpediente: 4 de 4 documentos (100 %). Secretaría lo revisará.", True, "10:14", id_="expediente_completo", color="#FFFFFF")
doc("04_documentos_chat.svg",
    titulo(4, "Los documentos llegan", "por el mismo chat",
           "La IA revisa cada foto. Si está borrosa o caducada, dice exactamente qué volver a enviar.")
    + telefono("wa") + c.svg())

# 5. Secretaría aprueba
c = Chat("tg")
c.burbuja("Expediente completo\n\nDiego Carrera, 8vo EGB\nRepresentante: Carolina Carrera\n\nCédula del estudiante: verificada\nCédula del representante: verificada\nCertificado de promoción: legible\nFoto: fondo blanco",
          False, "10:15", botones=["Aprobar", "Pedir corrección"], id_="expediente")
c.nota("Aprobado por Ana el 28/11 10:16", "aprobado", "#D1FAE5", "#065F46")
doc("05_secretaria_aprueba.svg",
    titulo(5, "Secretaría solo ve", "expedientes completos",
           "Los aprueba con un botón, y la familia recibe el aviso por WhatsApp.")
    + telefono("tg") + c.svg() + tap(*map(int, c.boton)))

# 6. Asistente de secretaría
c = Chat("tgrag")
c.burbuja("¿Cuánto es la pensión de 9no?", True, "11:02", id_="pregunta1")
c.burbuja("USD 265 al mes por 10 meses, y la matrícula USD 220.\nFuente: Pensiones y valores por grado 2027-2028.", False, "11:02", id_="respuesta1")
c.burbuja("¿Cuántas familias están sin respuesta?", True, "11:03", id_="pregunta2")
c.burbuja("Hay 8 familias en «sin respuesta». La más antigua es la de Diego Ocaña, con Paola Endara como asesora.", False, "11:03", id_="respuesta2")
doc("06_asistente.svg",
    titulo(6, "Un asistente", "para el equipo",
           "Preguntan por Telegram y responde con los documentos y los datos vivos del colegio.")
    + telefono("tgrag") + c.svg())

# 7. Certificado
cert = [
    '<g id="formulario">',
    '<rect x="960" y="190" width="420" height="520" rx="28" fill="#FFFFFF"/>',
    f'<text x="996" y="250" font-family="{FONT}" font-size="28" font-weight="bold" fill="{TINTA}">Solicitar certificado</text>',
]
for i, (lab, val) in enumerate([("Cédula del estudiante", "1750001016"), ("Tipo", "Matrícula"),
                                ("Correo", "carolina@ejemplo.com"), ("N.º de comprobante", "COMP-0011")]):
    yy = 300 + i * 92
    cert += [f'<text x="996" y="{yy}" font-family="{FONT}" font-size="17" fill="{GRIS}">{lab}</text>',
             f'<rect x="996" y="{yy + 12}" width="348" height="48" rx="10" fill="#F3F4F6"/>',
             f'<text x="1012" y="{yy + 44}" font-family="{FONT}" font-size="20" fill="{TINTA}">{val}</text>']
cert += [f'<rect x="996" y="650" width="348" height="44" rx="12" fill="{MORADO}"/>',
         f'<text x="1170" y="679" font-family="{FONT}" font-size="20" font-weight="bold" fill="#fff" text-anchor="middle">Enviar</text>', "</g>",
         '<g id="flecha"><path d="M1400 450 h80" stroke="#5B3DF5" stroke-width="8" stroke-linecap="round"/>'
         '<path d="M1470 428 l30 22 l-30 22" fill="none" stroke="#5B3DF5" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>',
         '<g id="pago_verificado"><rect x="1000" y="740" width="340" height="56" rx="28" fill="#D1FAE5"/>'
         f'<text x="1170" y="776" font-family="{FONT}" font-size="20" font-weight="bold" fill="#065F46" text-anchor="middle">Pago verificado</text></g>',
         '<g id="correo">',
         '<rect x="1520" y="190" width="320" height="600" rx="28" fill="#FFFFFF"/>',
         f'<text x="1548" y="246" font-family="{FONT}" font-size="22" font-weight="bold" fill="{TINTA}">Tu certificado</text>',
         f'<text x="1548" y="276" font-family="{FONT}" font-size="16" fill="{GRIS}">de matrícula está listo</text>',
         '<rect x="1560" y="310" width="240" height="320" rx="10" fill="#F9FAFB" stroke="#E5E7EB" stroke-width="2"/>',
         f'<text x="1680" y="350" font-family="{FONT}" font-size="15" font-weight="bold" fill="{TINTA}" text-anchor="middle">CERTIFICADO</text>',
         '<rect x="1590" y="370" width="180" height="10" rx="5" fill="#E5E7EB"/><rect x="1590" y="392" width="150" height="10" rx="5" fill="#E5E7EB"/>'
         '<rect x="1590" y="414" width="165" height="10" rx="5" fill="#E5E7EB"/>']
# QR simple
import random
random.seed(7)
qx, qy, m = 1625, 450, 10
cert.append(f'<g id="qr"><rect x="{qx - 8}" y="{qy - 8}" width="{11 * m + 16}" height="{11 * m + 16}" fill="#fff"/>')
for r in range(11):
    for col in range(11):
        esquina = (r < 3 and col < 3) or (r < 3 and col > 7) or (r > 7 and col < 3)
        if esquina or random.random() < 0.45:
            cert.append(f'<rect x="{qx + col * m}" y="{qy + r * m}" width="{m}" height="{m}" fill="{TINTA}"/>')
cert.append("</g>")
cert += [f'<rect x="1560" y="660" width="240" height="56" rx="12" fill="#F3F4F6"/>',
         f'<text x="1680" y="695" font-family="{FONT}" font-size="17" fill="{TINTA}" text-anchor="middle">certificado.pdf</text>', "</g>"]
doc("07_certificado.svg",
    titulo(7, "Certificados", "sin hacer fila",
           "El estudiante lo pide, el sistema verifica el pago y le llega el PDF por correo con un código QR.")
    + "".join(cert))

# 8. Verificación del QR
c = Chat("web", SY + 70)
ver = [telefono("web"),
       f'<g id="pagina_valido"><text x="{SX + SW / 2}" y="{SY + 110}" font-family="{FONT}" font-size="18" fill="{GRIS}" text-anchor="middle">verificar.lasecre.ec</text>',
       f'<circle cx="{SX + SW / 2}" cy="{SY + 260}" r="80" fill="#10B981"/>',
       f'<path d="M{SX + SW / 2 - 36} {SY + 262} l26 26 l50 -54" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>',
       f'<text x="{SX + SW / 2}" y="{SY + 400}" font-family="{FONT}" font-size="40" font-weight="bold" fill="#065F46" text-anchor="middle">VÁLIDO</text>',
       f'<text x="{SX + SW / 2}" y="{SY + 450}" font-family="{FONT}" font-size="20" fill="{TINTA}" text-anchor="middle">Certificado de matrícula</text>',
       f'<text x="{SX + SW / 2}" y="{SY + 482}" font-family="{FONT}" font-size="18" fill="{GRIS}" text-anchor="middle">Emitido el 28/11/2026</text>',
       f'<text x="{SX + SW / 2}" y="{SY + 512}" font-family="{FONT}" font-size="18" fill="{GRIS}" text-anchor="middle">Cédula ******1016</text>',
       f'<text x="{SX + SW / 2}" y="{SY + 560}" font-family="{FONT}" font-size="15" fill="{GRIS}" text-anchor="middle">El PDF no fue alterado (huella SHA-256)</text></g>',
       '<g id="tarjeta_revocado"><rect x="1590" y="720" width="260" height="120" rx="20" fill="#FEE2E2"/>'
       f'<text x="1720" y="770" font-family="{FONT}" font-size="28" font-weight="bold" fill="#991B1B" text-anchor="middle">REVOCADO</text>'
       f'<text x="1720" y="806" font-family="{FONT}" font-size="17" fill="#991B1B" text-anchor="middle">se ve al instante</text></g>']
doc("08_verificacion_qr.svg",
    titulo(8, "Cualquier empresa", "lo verifica en segundos",
           "Escanea el QR y ve si el certificado es válido, si fue revocado o si no existe. El QR no lleva datos personales.")
    + "".join(ver))

print("escenas:", sorted(p.name for p in OUT.glob("*.svg")))
