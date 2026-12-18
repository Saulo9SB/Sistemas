#!/usr/bin/env python3
"""08_anomalias_ia.py — Detección de inicios de sesión anómalos con aprendizaje automático (Isolation Forest).

Requisitos:  pip install scikit-learn numpy

Uso:
    python 08_anomalias_ia.py

Qué enseña: el flujo de cualquier sistema de IA para seguridad:
  1) datos  →  2) características (features)  →  3) modelo  →  4) puntuación  →  5) revisión humana.
Los datos son sintéticos: empleados que entran de día, desde su país y con su dispositivo habitual,
más algunos eventos raros (madrugada, país nuevo, muchos fallos previos, dispositivo nuevo).
Isolation Forest no necesita ejemplos de ataques etiquetados: aprende qué es "normal" y aísla lo raro.
"""
import numpy as np

try:
    from sklearn.ensemble import IsolationForest
except ImportError:
    raise SystemExit("Instala las dependencias:  pip install scikit-learn numpy")

rng = np.random.default_rng(42)
N = 2000
# Características: hora del día, ¿país habitual? (1/0), fallos previos en 1 h, ¿dispositivo conocido? (1/0), MB descargados
normal = np.column_stack([
    rng.normal(13, 2.5, N).clip(6, 21),
    rng.choice([1, 0], N, p=[0.98, 0.02]),
    rng.poisson(0.2, N),
    rng.choice([1, 0], N, p=[0.95, 0.05]),
    rng.gamma(2, 15, N),
])
raros = np.array([
    [3.2, 0, 25, 0, 40],      # madrugada, país nuevo, muchos fallos, dispositivo nuevo
    [2.5, 0, 0, 0, 2500],     # madrugada, país nuevo, descarga masiva (posible exfiltración)
    [14.0, 1, 40, 1, 20],     # horario normal pero 40 fallos previos (fuerza bruta lograda)
    [12.0, 1, 0, 1, 30],      # control: un evento totalmente normal
])
nombres = ["madrugada+país nuevo+fallos", "descarga masiva nocturna", "fuerza bruta lograda", "evento normal (control)"]

modelo = IsolationForest(n_estimators=200, contamination=0.01, random_state=0).fit(normal)
puntuaciones = -modelo.score_samples(raros)          # mayor = más anómalo
umbral = -np.percentile(modelo.score_samples(normal), 1)

print(f"Umbral de alerta (percentil 99 de lo normal): {umbral:.3f}\n")
for nombre, x, s in zip(nombres, raros, puntuaciones):
    estado = "🚨 ALERTA" if s > umbral else "✅ normal"
    print(f"{estado:10} puntuación {s:.3f}  {nombre:30} features={np.round(x, 1).tolist()}")

print("\nObserva el tercer caso: 40 fallos previos y luego un acceso exitoso es gravísimo, pero como solo UNA")
print("característica es rara, el modelo puede dejarlo pasar. Por eso en un SOC se combinan reglas explícitas")
print("(\"fallos > 10 y luego éxito\" = alerta siempre, como en 01_log_ssh.py) con modelos que encuentran lo inesperado.")
print("\nSiguiente paso realista: explicar cada alerta (¿qué característica pesó más?), medir falsos positivos con")
print("datos reales y dejar que un analista confirme antes de bloquear. La IA prioriza; la persona decide.")
