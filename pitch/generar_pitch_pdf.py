"""Genera el PDF del pitch de La Secre (6 diapositivas 16:9) sin librerías externas.

Texto vectorial (Helvetica) + capturas JPEG del video en pitch/img/.
Uso: python generar_pitch_pdf.py salida.pdf
"""
import struct
import sys
from pathlib import Path

SALIDA = sys.argv[1]
IMG = Path(__file__).parent / "img"
W, H = 960, 540

MORADO = (0.357, 0.239, 0.961)
TINTA = (0.067, 0.094, 0.153)
GRIS = (0.42, 0.45, 0.50)
FONDO = (0.969, 0.961, 1.0)
BLANCO = (1, 1, 1)
VERDE = (0.024, 0.373, 0.275)
VERDE_CLARO = (0.82, 0.98, 0.90)
NARANJA = (0.96, 0.62, 0.04)


def jpeg_size(data):
    i = 2
    while i < len(data):
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        if marker in (0xC0, 0xC1, 0xC2):
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        length = struct.unpack(">H", data[i + 2:i + 4])[0]
        i += 2 + length
    raise ValueError("JPEG sin SOF")


class Pagina:
    def __init__(self):
        self.ops = []
        self.imgs = {}

    def color(self, c, fill=True):
        self.ops.append(f"{c[0]:.3f} {c[1]:.3f} {c[2]:.3f} {'rg' if fill else 'RG'}")

    def rect(self, x, y, w, h, c):
        # (x, y) arriba-izquierda, como en pantalla
        self.color(c)
        self.ops.append(f"{x} {H - y - h} {w} {h} re f")

    def texto(self, x, y, s, size=14, c=TINTA, bold=False, ancho=None, lh=1.3):
        lineas = self.wrap(s, size, ancho) if ancho else [s]
        self.color(c)
        for k, l in enumerate(lineas):
            esc = l.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
            yy = H - y - size - k * size * lh
            self.ops.append(f"BT /{'F2' if bold else 'F1'} {size} Tf {x} {yy:.1f} Td ({esc}) Tj ET")
        return y + len(lineas) * size * lh

    @staticmethod
    def wrap(s, size, ancho):
        max_c = max(10, int(ancho / (size * 0.5)))
        out, actual = [], ""
        for p in s.split(" "):
            prueba = (actual + " " + p).strip()
            if len(prueba) > max_c and actual:
                out.append(actual)
                actual = p
            else:
                actual = prueba
        out.append(actual)
        return out

    def imagen(self, nombre, x, y, w):
        data = (IMG / nombre).read_bytes()
        iw, ih = jpeg_size(data)
        h = w * ih / iw
        clave = f"Im{len(self.imgs)}"
        self.imgs[clave] = (data, iw, ih)
        self.ops.append(f"q {w:.1f} 0 0 {h:.1f} {x} {H - y - h:.1f} cm /{clave} Do Q")
        return h


paginas = []


def nueva(num=None):
    p = Pagina()
    p.rect(0, 0, W, H, FONDO)
    p.rect(40, 30, 28, 28, MORADO)
    p.texto(45.5, 37.5, "LS", 13, BLANCO, True)
    p.texto(76, 37, "La Secre", 15, TINTA, True)
    if num:
        p.texto(W - 60, 37, f"{num}/6", 11, GRIS)
    paginas.append(p)
    return p


# 1. Portada
p = nueva()
p.texto(60, 150, "La Secre", 64, TINTA, True)
p.texto(60, 230, "La secretaría deja de perseguir papeles.", 26, MORADO, True, ancho=520)
p.texto(60, 300, "Admisiones, pagos y certificados para colegios sin área de TI, con WhatsApp, "
        "Telegram y Google, orquestados en n8n con IA.", 16, GRIS, ancho=500, lh=1.4)
p.texto(60, 430, "Diego · Haziel · Mateo · Rubiel · Selena", 15, TINTA, True)
p.texto(60, 455, "Track 3 · n8n Hackathon Quito 2026 · Equipo HaDeMaSe", 12, GRIS)
p.imagen("s1.jpg", 640, 70, 250)

# 2. Problema
p = nueva(2)
p.texto(60, 85, "El problema", 34, TINTA, True)
y = p.texto(60, 140, "Unos 3.600 colegios particulares y fiscomisionales en Ecuador atienden a las familias "
            "con un WhatsApp, una hoja de cálculo y papel.", 15, TINTA, ancho=840, lh=1.4)
y = p.texto(60, y + 10, "1. No tienen un área de TI: nadie automatiza lo repetitivo.", 15, TINTA, True, ancho=840)
y = p.texto(60, y + 4, "2. Los que tienen recursos no priorizan la atención: la familia que no recibe respuesta "
            "a tiempo escribe al siguiente colegio.", 15, TINTA, True, ancho=840, lh=1.4)
cards = [
    ("38.731", "estudiantes dejaron la educación privada en un año", "MinEduc vía El Mercurio, 2025"),
    ("+60%", "de colegios particulares está bajo el 75% de su capacidad", "Mattilda vía El Mercurio, 2025"),
    ("44%", "de consultas de admisión nunca recibe respuesta; el resto espera 14 h", "UPCEA, cliente incógnito 2025"),
]
for k, (n, t, f) in enumerate(cards):
    x = 60 + k * 285
    p.rect(x, 330, 265, 165, BLANCO)
    p.texto(x + 18, 345, n, 40, MORADO, True)
    p.texto(x + 18, 405, t, 13, TINTA, ancho=230, lh=1.35)
    p.texto(x + 18, 472, f, 9, GRIS)

# 3. Solución
p = nueva(3)
p.texto(60, 85, "La solución: La Secre actúa por la secretaría", 30, TINTA, True)
pasos = [("s1.jpg", "Responde en segundos por WhatsApp, a cualquier hora"),
         ("s2.jpg", "Asigna un asesor por turnos y lo avisa en Telegram"),
         ("s4.jpg", "La IA revisa cada documento y pide solo lo que falta"),
         ("s8.jpg", "Certificados con QR que cualquier empresa verifica")]
for k, (img, t) in enumerate(pasos):
    x = 60 + k * 215
    p.imagen(img, x + 25, 135, 150)
    p.rect(x + 2, 405, 26, 26, MORADO)
    p.texto(x + 10, 410, str(k + 1), 14, BLANCO, True)
    p.texto(x + 36, 405, t, 12, TINTA, ancho=160, lh=1.3)
p.texto(60, 490, "Además: alerta si nadie contactó a la familia, recordatorios automáticos, citas de pago en "
        "Google Calendar, lectura de facturas con IA y un asistente de secretaría.", 12, GRIS, ancho=840)

# 4. Cómo funciona
p = nueva(4)
p.texto(60, 85, "Cómo funciona", 34, TINTA, True)
canales = ["WhatsApp (familias)", "Telegram (equipo)", "Formularios web", "QR (empresas)"]
for k, c in enumerate(canales):
    p.rect(60, 150 + k * 58, 190, 44, BLANCO)
    p.texto(74, 164 + k * 58, c, 13, TINTA, True)
p.rect(300, 150, 300, 218, MORADO)
p.texto(322, 172, "n8n Cloud", 24, BLANCO, True)
p.texto(322, 210, "15 workflows con nodos nativos. Un solo trigger por canal reparte cada mensaje o clic.",
        13, BLANCO, ancho=260, lh=1.4)
p.texto(322, 300, "Sin servidores propios ni app nueva.", 13, BLANCO, True, ancho=260)
servicios = ["Gemini Flash: extrae, redacta, revisa documentos y facturas", "Google Sheets: datos y configuración",
             "Drive, Docs y Calendar", "Gmail y QuickChart (QR)"]
for k, s in enumerate(servicios):
    p.rect(650, 150 + k * 58, 250, 44, BLANCO)
    p.texto(662, 158 + k * 58, s, 11, TINTA, ancho=230, lh=1.25)
for yy in (172, 230, 288, 346):
    p.rect(254, yy, 42, 3, MORADO)
    p.rect(604, yy, 42, 3, MORADO)
dec = ["Se configura sin programar: costos, documentos y tiempos viven en una hoja.",
       "La IA filtra, la institución decide: aprobación y firma siguen siendo humanas.",
       "El QR no lleva datos personales; un hash SHA-256 detecta PDF alterados."]
for k, d in enumerate(dec):
    p.texto(60, 405 + k * 30, "· " + d, 13, TINTA, ancho=860)

# 5. Funciona hoy
p = nueva(5)
p.texto(60, 85, "Funciona hoy, de punta a punta", 34, TINTA, True)
pruebas = ["Una familia escribe al WhatsApp: respuesta en segundos y aviso al asesor en Telegram",
           "El asesor marca contactado y agenda el pago: evento en Calendar y cita por WhatsApp",
           "Colecturía envía una factura: la IA la lee y registra el pago de la familia correcta",
           "Una cédula borrosa: la IA explica qué volver a enviar",
           "Secretaría pregunta al asistente: responde con 17 documentos y datos vivos",
           "Se emite un certificado: su QR muestra Válido o Revocado al instante"]
for k, t in enumerate(pruebas):
    y0 = 145 + k * 42
    p.rect(60, y0, 22, 22, VERDE_CLARO)
    p.texto(66, y0 + 4, "OK", 9, VERDE, True)
    p.texto(95, y0 + 3, t, 14, TINTA, ancho=520)
p.imagen("s7.jpg", 640, 145, 280)
p.rect(60, 420, 840, 80, BLANCO)
p.texto(80, 433, "Hoy los colegios usan WhatsApp a mano, plataformas de notas o un CRM.", 14, GRIS, ancho=800)
p.texto(80, 460, "Todos guardan datos. La Secre actúa.", 20, MORADO, True)

# 6. Cierre
p = nueva(6)
p.texto(60, 85, "Qué sigue", 34, TINTA, True)
p.texto(60, 150, "Hoy", 18, MORADO, True)
p.texto(60, 178, "Funciona con datos de prueba en n8n Cloud, con WhatsApp, Telegram y Google.", 15, TINTA, ancho=400, lh=1.4)
p.texto(500, 150, "Necesitamos", 18, MORADO, True)
p.texto(500, 178, "Un colegio piloto en Quito y un número verificado de WhatsApp Business.", 15, TINTA, ancho=400, lh=1.4)
p.rect(60, 290, 840, 120, MORADO)
p.texto(90, 318, "Con La Secre, la secretaría", 30, BLANCO, True)
p.texto(90, 358, "deja de perseguir papeles.", 30, BLANCO, True)
p.texto(60, 450, "Código y documentación: github.com/AdrianMP16/edutech26-t3-HaDeMaSe", 13, GRIS)
p.texto(60, 472, "Todos los datos del prototipo son ficticios.", 11, GRIS)

# --- Escribir el PDF ---
objs = []


def add(b):
    objs.append(b)
    return len(objs)


catalogo = add(None)
paginas_obj = add(None)
f1 = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
f2 = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
kids = []
for pg in paginas:
    xobjs = []
    for clave, (data, iw, ih) in pg.imgs.items():
        n = add(b"<< /Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace /DeviceRGB "
                b"/BitsPerComponent 8 /Filter /DCTDecode /Length %d >>\nstream\n" % (iw, ih, len(data))
                + data + b"\nendstream")
        xobjs.append(f"/{clave} {n} 0 R")
    cont = "\n".join(pg.ops).encode("cp1252")
    c = add(b"<< /Length %d >>\nstream\n" % len(cont) + cont + b"\nendstream")
    res = f"<< /Font << /F1 {f1} 0 R /F2 {f2} 0 R >> /XObject << {' '.join(xobjs)} >> >>"
    kids.append(add(f"<< /Type /Page /Parent {paginas_obj} 0 R /MediaBox [0 0 {W} {H}] /Contents {c} 0 R "
                    f"/Resources {res} >>".encode()))
objs[catalogo - 1] = f"<< /Type /Catalog /Pages {paginas_obj} 0 R >>".encode()
objs[paginas_obj - 1] = f"<< /Type /Pages /Kids [{' '.join(f'{k} 0 R' for k in kids)}] /Count {len(kids)} >>".encode()

pdf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
offs = []
for i, o in enumerate(objs, 1):
    offs.append(len(pdf))
    pdf += f"{i} 0 obj\n".encode() + o + b"\nendobj\n"
xref = len(pdf)
pdf += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
for o in offs:
    pdf += f"{o:010d} 00000 n \n".encode()
pdf += f"trailer\n<< /Size {len(objs) + 1} /Root {catalogo} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
Path(SALIDA).write_bytes(pdf)
print("ok", len(paginas), "páginas,", len(pdf) // 1024, "KB")
