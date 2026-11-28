"""Pista lo-fi original para el video del pitch (90 s, 85 BPM), generada por síntesis.

Uso: python musica_lofi.py salida.wav [duracion_segundos]
Sin samples ni música de terceros: todo se sintetiza aquí.
"""
import sys
import wave

import numpy as np

SR = 44100
SALIDA = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 90.3
BPM = 85
BEAT = 60 / BPM
BAR = 4 * BEAT
N = int(DUR * SR)
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def nota(m):  # MIDI -> Hz
    return 440.0 * 2 ** ((m - 69) / 12)


def agregar(sig, t0, gan=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gan * (1 - pan) * 0.5 * 2 ** 0.5
    R[i:i + len(sig)] += sig * gan * (1 + pan) * 0.5 * 2 ** 0.5


def paso_bajo(x, corte):
    a = np.exp(-2 * np.pi * corte / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k in range(len(x)):  # un polo; las señales son cortas
        acc = (1 - a) * x[k] + a * acc
        y[k] = acc
    return y


def piano(m, dur):
    t = np.arange(int(dur * SR)) / SR
    f = nota(m) * (1 + rng.normal(0, 0.0007))
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
         + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6))
    env = np.minimum(t / 0.01, 1) * np.exp(-t * 1.6)
    trem = 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    return s * env * trem


def pad(ms, dur):
    t = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * nota(m) * t) + np.sin(2 * np.pi * nota(m) * 1.003 * t) for m in ms)
    env = np.minimum(t / 0.8, 1) * np.minimum((dur - t) / 0.8, 1)
    return s * env / len(ms)


def bajo(m, dur):
    t = np.arange(int(dur * SR)) / SR
    f = nota(m)
    s = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(t / 0.015, 1) * np.exp(-t * 2.2)


def bombo():
    t = np.arange(int(0.35 * SR)) / SR
    f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def caja():
    t = np.arange(int(0.25 * SR)) / SR
    ruido = paso_bajo(rng.normal(0, 1, len(t)), 3500)
    return (ruido * 0.8 + 0.3 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 18)


def charles():
    t = np.arange(int(0.06 * SR)) / SR
    ruido = rng.normal(0, 1, len(t))
    ruido = ruido - paso_bajo(ruido, 6000)  # paso alto
    return ruido * np.exp(-t * 60)


# Progresión lo-fi en Do mayor: Fmaj7 - Em7 - Dm7 - Cmaj7 (una por compás)
acordes = [
    ([53, 57, 60, 64], 41),  # Fmaj7, bajo F
    ([52, 55, 59, 62], 40),  # Em7, bajo E
    ([50, 53, 57, 60], 38),  # Dm7, bajo D
    ([48, 52, 55, 59], 36),  # Cmaj7, bajo C
]
melodia = [76, 74, 72, 69, 72, 74, 79, 76]  # pentatónica, suelta

KICK, SNARE, HAT = bombo(), caja(), charles()
compases = int(np.ceil(DUR / BAR))
for b in range(compases):
    t0 = b * BAR
    notas, raiz = acordes[b % 4]
    # piano: acorde en el 1 y un eco suave en el "y" del 2
    for j, m in enumerate(notas):
        agregar(piano(m, BAR), t0 + j * 0.012, 0.10, -0.2 + j * 0.13)
        agregar(piano(m + 12 if j == 3 else m, BEAT * 2), t0 + 1.5 * BEAT + j * 0.01, 0.04, 0.2)
    agregar(pad([m + 12 for m in notas[:3]], BAR), t0, 0.05, 0.0)
    if b >= 1:
        agregar(bajo(raiz, BEAT * 1.6), t0, 0.22)
        agregar(bajo(raiz + 7, BEAT * 0.9), t0 + 2.5 * BEAT, 0.12)
    final = b >= compases - 1
    if 2 <= b and not final:
        for beat in (0, 2):
            agregar(KICK, t0 + beat * BEAT, 0.30)
        agregar(KICK, t0 + 2.75 * BEAT, 0.12)
        for beat in (1, 3):
            agregar(SNARE, t0 + beat * BEAT + 0.02, 0.10, 0.1)
        for k in range(8):
            swing = 0.06 * BEAT if k % 2 else 0
            agregar(HAT, t0 + k * BEAT / 2 + swing, 0.05 if k % 2 else 0.08, 0.35)
    # melodía suelta en los compases 8-15 y 20-27
    if 8 <= b < 16 or 20 <= b < 28:
        if b % 2 == 0:
            for k, m in enumerate(melodia[(b // 2) % 2 * 4:(b // 2) % 2 * 4 + 4]):
                agregar(piano(m, BEAT * 1.5), t0 + k * BEAT + rng.uniform(0, 0.02), 0.045, 0.25)

# Textura de vinilo
ruido = paso_bajo(rng.normal(0, 1, N), 2500) * 0.004
chasquidos = (rng.random(N) < 0.00012) * rng.normal(0, 0.25, N)
L += ruido + chasquidos
R += ruido + np.roll(chasquidos, 37)

# Suavizado general (tono cálido), fundidos y normalización
def suavizar(x):
    a = np.exp(-2 * np.pi * 5000 / SR)
    from itertools import accumulate  # noqa: F401  (se usa filtro vectorizado abajo)
    y = np.empty_like(x)
    y[0] = x[0]
    # filtro de un polo vectorizado por bloques
    for k in range(1, len(x)):
        y[k] = (1 - a) * x[k] + a * y[k - 1]
    return y

L, R = suavizar(L), suavizar(R)
t = np.arange(N) / SR
fundido = np.minimum(t / 2.5, 1) * np.minimum((DUR - t) / 3.5, 1)
L *= fundido
R *= fundido
pico = max(np.abs(L).max(), np.abs(R).max())
L, R = L / pico * 0.89, R / pico * 0.89

datos = (np.stack([L, R], axis=1) * 32767).astype(np.int16)
with wave.open(SALIDA, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(datos.tobytes())
print("ok", SALIDA, round(DUR, 1), "s")
