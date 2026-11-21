# PROMPT DE IMPLEMENTACIÓN PARA CURSOR / IDE
# Road To GOAT — Alquimia Interna: Protocolos Avanzados
# ──────────────────────────────────────────────────────────────────────────────
# Pega este prompt completo en Cursor o en tu IDE con IA.
# IMPORTANTE: Comparte también el archivo del componente actual de
# Alquimia (AlquimiaTab.jsx o como lo tengas nombrado) para que el
# IDE vea el contexto real antes de modificar.
# ──────────────────────────────────────────────────────────────────────────────

Estoy trabajando en Road To GOAT (RTG), una PWA de alto rendimiento personal
construida con React 18, Vite 5, Zustand y Framer Motion.
Estética: Carbon & Gold. Colores principales:
  VOID    = "#050507"
  GOLD    = "#D4A853"
  GOLD_L  = "#F5E6C8"
  ELITE   = "#A78BFA"
  ALERT   = "#FB7185"
  GREEN   = "#6EE7B7"
  BLUE    = "#60A5FA"
  DIM     = "#7a7670"
  CARD    = "#0E0E12"
  BORDER  = "#1A1A22"
Tipografías: Cinzel (títulos, fontWeight 900) y DM Sans (cuerpo).

Necesito extender el módulo existente de Alquimia Interna con 3 features nuevas.
NO crees un módulo nuevo. Todo va dentro de AlquimiaTab (o el componente
equivalente que contenga los protocolos de respiración y el Polo a Tierra).

═══════════════════════════════════════════════════════════════════════════════
FEATURE 1 — SISTEMA OPERATIVO SEMANAL (selector de estado del día)
═══════════════════════════════════════════════════════════════════════════════

Crea un componente SistemaOperativoSemanal que aparezca en la parte superior
de Alquimia Interna. Muestra el día actual de la semana y permite al usuario
confirmar o cambiar el "estado neurológico" del día según este calendario:

  Lunes   → GAMMA — Arquitectura Profunda
  Martes  → GAMMA — Arquitectura Profunda
  Miérco  → ALFA  — Orquestación y Liderazgo
  Jueves  → GAMMA — Ejecución Táctica
  Viernes → ALFA  — Cierre Estratégico
  Sábado  → LAVADO — Recalibración de Receptores
  Domingo → LAVADO — Recalibración de Receptores

Para cada estado, muestra:
- Un badge visual con el color correspondiente:
    GAMMA  → color: "#D4A853" (GOLD)
    ALFA   → color: "#A78BFA" (ELITE)
    LAVADO → color: "#6EE7B7" (GREEN)
- El nombre del estado y su subtítulo
- Los compuestos recomendados para ese día:
    GAMMA:  Cacao Ceremonial 100% + Melena de León
    ALFA:   Matcha Grado Ceremonial + Cordyceps o Rhodiola Rosea
    LAVADO: Cero estimulantes — solo hidratación mineral profunda
- Una descripción corta de la intención del día (máx 2 líneas)

El usuario puede confirmar el estado del día (guarda en localStorage como
"rtg_estado_dia_YYYY-MM-DD") o sobreescribirlo manualmente si su contexto
es diferente al calendario default.

Cuando el estado es LAVADO, mostrar un aviso suave en toda la sección de
protocolos: "Día de recalibración — descansa el sistema nervioso."
No bloquear el acceso, solo informar.

═══════════════════════════════════════════════════════════════════════════════
FEATURE 2 — CAMISA DE HIERRO (Zhan Zhuang / Qigong Marcial)
═══════════════════════════════════════════════════════════════════════════════

Añade una nueva tarjeta de protocolo dentro de la lista de técnicas existentes
de Alquimia (donde ya están Box Breathing, 4-7-8, Wim Hof, etc.).

Nombre: "Camisa de Hierro — Zhan Zhuang"
Badge: "QIGONG MARCIAL" en color GOLD

Al activar el protocolo, muestra un modal de pantalla completa (igual al estilo
del Polo a Tierra existente) con 3 fases guiadas:

FASE 1 — POSTURA BASE (sin timer, el usuario confirma cuando está listo):
  Instrucción en pantalla:
  "Pies al ancho de hombros. Rodillas levemente flexionadas.
  Coxis hacia abajo, columna elongada, mentón retraído.
  Brazos en abrazo de árbol frente al pecho.
  Tensión isométrica distribuida en piernas, core y espalda.
  Cuando la postura esté asentada, continúa."
  Botón: "Postura lista →"

FASE 2 — RESPIRACIÓN ÓSEA (timer de 10 minutos):
  Muestra el Orbe existente de RTG pero en color GOLD (no ELITE).
  El Orbe pulsa lentamente: inhala 4 seg, retén 4 seg, exhala 6 seg.
  Instrucción: "Inhala imaginando energía en manos y pies.
  Retén con el suelo pélvico activo.
  Exhala sin perder la postura."
  Genera tono binaural a 40Hz (Gamma) con Web Audio API durante toda la fase.
  Countdown visible en el centro del Orbe (10:00 → 0:00).

FASE 3 — TRANSICIÓN (sin timer, instrucción final):
  "Tres respiraciones profundas que asientan la energía en el abdomen inferior.
  El cuerpo está blindado. El sistema está listo para el trabajo profundo."
  Botón: "Protocolo completado ✓"

Al completar el protocolo:
  - Guarda en localStorage: "rtg_camisa_hierro_YYYY-MM-DD": true
  - Muestra una notificación toast en estilo RTG: "Sistema blindado. ⚔️"
  - Si el Deep Work Timer existe y está inactivo, mostrar un botón directo:
    "Iniciar Deep Work ahora →"

═══════════════════════════════════════════════════════════════════════════════
FEATURE 3 — SECUENCIA DE IGNICIÓN (ritual de 30 minutos pre-trabajo profundo)
═══════════════════════════════════════════════════════════════════════════════

Crea una tarjeta de protocolo nueva llamada "Secuencia de Ignición".
Badge: "RITUAL MATUTINO" en color ALERT.
Descripción corta: "30 minutos. Prohibido tocar una pantalla antes de completarla."

Al activar, muestra un wizard de 4 pasos con barra de progreso dorada en la parte superior:

PASO 1 — PREPARACIÓN TÉRMICA Y OLFATIVA (sin timer, confirmación manual):
  Icono: 🫖
  Título: "Preparación del Cacao"
  Instrucción:
  "Prepara el cacao ceremonial con agua a 75-80°C.
  Emulsiona con batidor de madera.
  Inhala el vapor antes del primer trago para anclar el estado mental.
  Por encima de 80°C se degradan los flavonoles antioxidantes."
  Botón: "Cacao listo →"

PASO 2 — ENRAIZAMIENTO ESTÁTICO / ZHAN ZHUANG (timer 10 minutos):
  Icono: 🧍
  Título: "Camisa de Hierro"
  Instrucción: Misma postura que en Feature 2, versión comprimida.
  Timer de 10 minutos. Orbe gold pulsando despacio.
  Al completar: avanza automáticamente al paso 3.

PASO 3 — COMPRESIÓN ÓSEA / RESPIRACIÓN ÓSEA (timer 10 minutos):
  Icono: 🫁
  Título: "Respiración Ósea"
  Instrucción:
  "Postura estática. Inhala por nariz imaginando energía ascendiendo.
  Retén con suelo pélvico activo.
  Exhala sin perder la estructura.
  Favorece el retorno venoso y la perfusión cerebral."
  Timer 10 minutos. Tono binaural 40Hz activo.

PASO 4 — TRANSICIÓN LETAL (sin timer, manual):
  Icono: ⚡
  Título: "Transición Letal"
  Instrucción:
  "Tres respiraciones profundas que asientan la energía en el abdomen inferior.
  En este punto el cuerpo está blindado.
  El sistema está listo para el trabajo profundo. No antes."
  Botón: "Sistema listo. Comenzar →"

Al completar la Secuencia completa:
  - Guarda: "rtg_ignicion_YYYY-MM-DD": true
  - Dispara la animación de partículas doradas (tsParticles) si existe
  - Muestra la frase: "El Arquitecto está en posición."
  - Botón directo al Deep Work Timer

═══════════════════════════════════════════════════════════════════════════════
NOTAS GENERALES DE IMPLEMENTACIÓN
═══════════════════════════════════════════════════════════════════════════════

1. Todos los timers usan setInterval limpiado en useEffect cleanup.
   No usar setTimeout encadenados.

2. El tono binaural de 40Hz se genera así con Web Audio API:
   const ctx = new AudioContext();
   const osc = ctx.createOscillator();
   osc.frequency.setValueAtTime(40, ctx.currentTime);
   osc.connect(ctx.destination);
   osc.start();
   // cleanup: osc.stop(); ctx.close();
   Volumen bajo: añadir GainNode con gain.value = 0.04

3. Todos los datos se guardan en localStorage con prefijo rtg_
   Nunca almacenar datos sin ese prefijo.

4. El estilo de los modales sigue el patrón del Polo a Tierra existente:
   position: fixed, inset: 0
   background: rgba(5,5,7,0.95)
   backdropFilter: blur(8px)
   zIndex: 9999

5. Los botones de acción primaria siguen este patrón:
   background: linear-gradient(135deg, #D4A853, #A87B2F)
   color: #050507
   fontFamily: 'Cinzel', serif
   fontWeight: 800
   borderRadius: 12px

6. NO modificar el Polo a Tierra existente.
   NO modificar el store de Zustand sin entender el schema actual.
   PREGUNTAR antes de tocar cualquier lógica de Sello del Día.

7. El Health Manifest (HealthManifest.jsx) ya está creado y listo.
   Intégralo en AlquimiaTab así:
   - Si !localStorage.getItem("rtg_health_manifest_accepted"),
     renderiza <HealthManifest onAccept={...} /> en lugar del contenido normal.
   - Una vez aceptado, renderiza el contenido completo de Alquimia.

═══════════════════════════════════════════════════════════════════════════════
ORDEN DE IMPLEMENTACIÓN RECOMENDADO
═══════════════════════════════════════════════════════════════════════════════

1. Primero: integrar HealthManifest.jsx (ya está construido, solo integrar)
2. Segundo: Feature 1 — Sistema Operativo Semanal (solo UI + localStorage)
3. Tercero: Feature 2 — Camisa de Hierro (protocolo completo)
4. Cuarto: Feature 3 — Secuencia de Ignición (usa partes de Feature 2)

Cada feature es independiente. Si una falla, las otras no se rompen.

═══════════════════════════════════════════════════════════════════════════════
CONTEXTO DE LA APP PARA ENTENDER EL CÓDIGO EXISTENTE
═══════════════════════════════════════════════════════════════════════════════

- Framework: React 18 + Vite 5
- Estado global: Zustand (buscar el store, no asumir su nombre)
- Animaciones: Framer Motion — usar motion.div cuando sea posible
- Routing entre tabs: buscar cómo está implementado (puede ser estado, puede ser react-router)
- El Orbe de respiración ya existe como componente — reutilizarlo, no reescribirlo
- tsParticles ya está en el proyecto — importarlo del módulo existente
- Web Audio API ya se usa en el proyecto — buscar dónde para seguir el mismo patrón
- Todos los datos en localStorage con prefijo "rtg_"

Antes de escribir código, lee los archivos:
  1. El componente actual de AlquimiaTab (o equivalente)
  2. El store de Zustand
  3. Cualquier componente de Orbe o respiración existente
  4. Cómo se implementa el Polo a Tierra (para seguir el mismo patrón de modal)

No inventes estructura. Lee primero, implementa después.
