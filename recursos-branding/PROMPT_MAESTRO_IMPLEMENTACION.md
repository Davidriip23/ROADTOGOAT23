# PROMPT MAESTRO DE IMPLEMENTACIÓN — ROAD TO GOAT (RTG)
# Para: Cursor AI / cualquier IDE con asistente IA
# ──────────────────────────────────────────────────────────────────────────────
# INSTRUCCIÓN INICIAL OBLIGATORIA:
# Antes de escribir UNA SOLA línea de código, lee completamente estos archivos:
#   1. App.jsx (o el componente raíz de la app)
#   2. El componente de tabs/navegación principal
#   3. El store de Zustand (busca archivos con "store" o "useStore" en el nombre)
#   4. AlquimiaTab.jsx (o el componente equivalente de Alquimia)
#   5. TrackerTab.jsx (o el componente equivalente del Tracker)
#   6. CodiceDinamico.jsx (o el componente equivalente del Códice)
# NO asumas la estructura. Léela primero.
# ──────────────────────────────────────────────────────────────────────────────

Estoy trabajando en Road To GOAT (RTG), una PWA de alto rendimiento personal.
Stack: React 18, Vite 5, Zustand, Framer Motion, tsParticles.
Todos los datos se guardan en localStorage con prefijo "rtg_".
Nunca guardes datos sin ese prefijo.

PALETA DE COLORES (usar exactamente estos valores):
  VOID    = "#050507"   → fondo general
  CARD    = "#0E0E12"   → fondo de cards
  CARD2   = "#13110D"   → fondo de cards secundarias
  BORDER  = "#1A1A22"   → bordes
  GOLD    = "#D4A853"   → acento principal
  GOLD_L  = "#F5E6C8"   → texto dorado claro
  GOLD_D  = "#A87B2F"   → dorado oscuro (gradientes)
  ELITE   = "#A78BFA"   → púrpura (subconsciente)
  ALERT   = "#FB7185"   → rojo/rosa (emergencia)
  GREEN   = "#6EE7B7"   → verde (finanzas, salud)
  BLUE    = "#60A5FA"   → azul (análisis)
  DIM     = "#7a7670"   → texto secundario
  WHITE   = "#F0EDE8"   → texto principal

TIPOGRAFÍAS:
  Títulos:  'Cinzel', serif — fontWeight: 900
  Cuerpo:   'DM Sans', system-ui, sans-serif

PATRONES DE ESTILO OBLIGATORIOS:
  Botón primario:
    background: linear-gradient(135deg, #D4A853, #A87B2F)
    color: #050507, borderRadius: 12px
    fontFamily: 'Cinzel', serif, fontWeight: 800

  Modal/overlay:
    position: fixed, inset: 0
    background: rgba(5,5,7,0.95)
    backdropFilter: blur(8px)
    zIndex: 9999

  Cards:
    background: #0E0E12
    border: 1px solid #1A1A22
    borderRadius: 14px

═══════════════════════════════════════════════════════════════════════════════
TAREA 1 — INTEGRAR HealthManifest.jsx
═══════════════════════════════════════════════════════════════════════════════

El archivo HealthManifest.jsx ya existe en src/components/.
NO lo reescribas. Solo intégralo.

En AlquimiaTab (o el componente que contiene los protocolos de respiración):

1. Importa el componente:
   import HealthManifest from "../components/HealthManifest";

2. Añade este estado al inicio del componente:
   const [manifestAceptado, setManifestAceptado] = useState(
     () => !!localStorage.getItem("rtg_health_manifest_accepted")
   );

3. En el JSX, antes de renderizar el contenido de Alquimia:
   if (!manifestAceptado) {
     return (
       <HealthManifest
         onAccept={() => {
           localStorage.setItem("rtg_health_manifest_accepted", "true");
           setManifestAceptado(true);
         }}
       />
     );
   }

El manifiesto se muestra UNA SOLA VEZ. Una vez aceptado, no vuelve a aparecer.

═══════════════════════════════════════════════════════════════════════════════
TAREA 2 — INTEGRAR WelcomeScreen.jsx
═══════════════════════════════════════════════════════════════════════════════

El archivo WelcomeScreen.jsx ya existe en src/components/.
NO lo reescribas. Solo intégralo en App.jsx (o el componente raíz).

1. Importa:
   import WelcomeScreen from "./components/WelcomeScreen";

2. Añade este estado en el componente raíz:
   const [onboarded, setOnboarded] = useState(
     () => !!localStorage.getItem("rtg_onboarded")
   );

3. En el return del componente raíz, ANTES de renderizar las tabs:
   if (!onboarded) {
     return (
       <WelcomeScreen
         onFinish={(nombre) => {
           localStorage.setItem("rtg_onboarded", "true");
           if (nombre) localStorage.setItem("rtg_nombre_usuario", nombre);
           setOnboarded(true);
         }}
       />
     );
   }

Se muestra solo la primera vez que el usuario abre la app.

═══════════════════════════════════════════════════════════════════════════════
TAREA 3 — INTEGRAR ConfirmSeal.jsx (Confirmación antes del Sello)
═══════════════════════════════════════════════════════════════════════════════

El archivo ConfirmSeal.jsx ya existe en src/components/.
Exporta dos cosas: el hook useConfirmSeal y el componente ConfirmSealModal.

Busca en el código el botón o función que ejecuta el "Cierre del Día" o
"Sellar el Día". Puede llamarse handleCierre, sealDay, closeDayRitual,
o similar. Cuando lo encuentres:

1. En el componente que tiene ese botón, importa:
   import { useConfirmSeal, ConfirmSealModal } from "../components/ConfirmSeal";

2. Añade el hook:
   const { confirm, modalProps } = useConfirmSeal();

3. Envuelve la función de cierre existente:
   async function handleCierre() {
     // Calcula el % actual de hábitos completados
     // Si ya existe esa variable en el código, úsala directamente
     const progressoActual = /* tu variable de porcentaje */;

     const ok = await confirm({
       progress: progressoActual,
       eliteDayThreshold: 80
     });
     if (!ok) return;

     // Aquí va tu lógica ORIGINAL de cierre sin cambios
     tuLogicaOriginalDeCierre();
   }

4. Añade el modal al final del JSX del componente (antes del </div> final):
   <ConfirmSealModal {...modalProps} />

NO modifiques la lógica original de cierre. Solo la envuelves con la confirmación.

═══════════════════════════════════════════════════════════════════════════════
TAREA 4 — INTEGRAR GlobalFAB.jsx (Polo a Tierra siempre visible)
═══════════════════════════════════════════════════════════════════════════════

El archivo GlobalFAB.jsx ya existe en src/components/.
Debe vivir FUERA del sistema de tabs, en el layout raíz.

En App.jsx (o el componente raíz que envuelve todo):

1. Importa:
   import GlobalFAB from "./components/GlobalFAB";

2. En el return, DESPUÉS de las tabs pero DENTRO del div raíz:
   <div id="app-root">
     {/* tus tabs aquí */}
     <GlobalFAB />   {/* ← añadir aquí, siempre al final */}
   </div>

El FAB tiene position: fixed y zIndex: 8000, así que se posiciona solo.
bottom: 88px para que quede encima de la barra de tabs.
AJUSTA ese valor si tu barra de tabs tiene una altura diferente.
Busca la altura real de tu tab bar y ajusta en GlobalFAB.jsx línea:
  bottom: 88,  ← cambia este número según tu layout

═══════════════════════════════════════════════════════════════════════════════
TAREA 5 — INTEGRAR ExportImportPanel.jsx (Backup de datos)
═══════════════════════════════════════════════════════════════════════════════

El archivo ExportImportPanel.jsx ya existe en src/components/.
Va en la tab de Configuración / Settings de la app.

1. Busca el componente de Configuración o Settings (puede llamarse
   ConfigTab, SettingsTab, AjustesTab o similar).

2. Importa:
   import ExportImportPanel from "../components/ExportImportPanel";

3. Añade el componente dentro del contenido de Settings:
   <ExportImportPanel />

El componente es autónomo — maneja todo internamente.
VERIFICA que el prefijo en ExportImportPanel.jsx sea "rtg_".
Si tu app usa un prefijo diferente, cambia la constante PREFIX en ese archivo.

═══════════════════════════════════════════════════════════════════════════════
TAREA 6 — INTEGRAR wellbeingDetector.js (Detección de bienestar)
═══════════════════════════════════════════════════════════════════════════════

El archivo wellbeingDetector.js ya existe en src/utils/.
Se usa en la Matriz de Fricción cuando el usuario registra una emoción.

1. Busca el componente o función donde el usuario guarda una entrada
   en la Matriz de Fricción (registra tarea + emoción bloqueante).

2. Importa en ese archivo:
   import { saveMatrizEntry, WELLBEING_MESSAGE } from "../utils/wellbeingDetector";

3. Reemplaza el guardado directo en localStorage por:
   const resultado = saveMatrizEntry({
     tarea: valorDeLaTarea,
     emocion: valorDeLaEmocion   // "dolor", "miedo", "pereza", etc.
   });

   // El detector analiza el patrón y avisa si es necesario
   if (resultado.showNudge) {
     setMensajeBienestar(resultado.message);
   }

4. Muestra el mensaje de forma SUTIL — no un popup, no una alerta:
   {mensajeBienestar && (
     <p style={{
       fontSize: 11,
       color: "#6EE7B7",
       fontStyle: "italic",
       lineHeight: 1.6,
       marginTop: 8,
       padding: "8px 12px",
       background: "rgba(110,231,183,0.06)",
       border: "1px solid rgba(110,231,183,0.15)",
       borderRadius: 8,
     }}>
       {mensajeBienestar}
     </p>
   )}

El mensaje aparece máximo UNA VEZ cada 7 días (cooldown automático).

═══════════════════════════════════════════════════════════════════════════════
TAREA 7 — INTEGRAR FrutaCircadiana.jsx (Nutrición táctica circadiana)
═══════════════════════════════════════════════════════════════════════════════

El archivo FrutaCircadiana.jsx ya existe en src/components/.
Se integra en DOS lugares — elige el que tenga más sentido según la estructura:

OPCIÓN A (recomendada) — En el Tracker, como contexto del hábito Nutrición:
  Busca donde se renderiza el hábito de "Nutrición" en el Tracker.
  Añade debajo o al lado un botón "Guía de fruta →" que muestre el componente
  en un estado expandido o modal.

OPCIÓN B — En el Códice Dinámico, como nueva sección:
  Busca el componente del Códice y añade una nueva sección titulada
  "Nutrición Táctica" con el componente:

  import FrutaCircadiana from "../components/FrutaCircadiana";

  // Si ya tienes el estado neurológico del día en Zustand:
  <FrutaCircadiana estadoNeurologico={estadoDia} />

  // Si todavía no tienes ese dato:
  <FrutaCircadiana />

  // estadoNeurologico acepta: "gamma" | "alfa" | "lavado" | null

═══════════════════════════════════════════════════════════════════════════════
TAREA 8 — AÑADIR privacy-policy.html al repo
═══════════════════════════════════════════════════════════════════════════════

El archivo privacy-policy.html ya existe.
NO es un componente React — es un archivo HTML estático.

1. Cópialo a la carpeta "public/" del proyecto:
   public/privacy-policy.html

2. En Netlify estará disponible en:
   https://roadtogoat23.netlify.app/privacy-policy.html

3. Este es el link que debes poner en Google Play Console
   cuando te pida la URL de la Política de Privacidad.

NO necesitas crear una ruta en React Router para esto.
Los archivos en public/ se sirven estáticos automáticamente.

═══════════════════════════════════════════════════════════════════════════════
ORDEN DE IMPLEMENTACIÓN — HAZLO EN ESTE ORDEN EXACTO
═══════════════════════════════════════════════════════════════════════════════

Hazlo tarea por tarea. No pases a la siguiente hasta que la anterior
compile sin errores y funcione en localhost:5173.

  1. TAREA 8 → public/privacy-policy.html (sin código, solo copiar)
  2. TAREA 4 → GlobalFAB en App.jsx (visible inmediatamente, fácil de verificar)
  3. TAREA 2 → WelcomeScreen en App.jsx (borra rtg_onboarded de localStorage para testear)
  4. TAREA 5 → ExportImportPanel en Settings (verifica que exporta JSON correcto)
  5. TAREA 1 → HealthManifest en AlquimiaTab (borra rtg_health_manifest_accepted para testear)
  6. TAREA 3 → ConfirmSeal en el componente de Cierre del Día
  7. TAREA 6 → wellbeingDetector en la Matriz de Fricción
  8. TAREA 7 → FrutaCircadiana en Tracker o Códice

═══════════════════════════════════════════════════════════════════════════════
REGLAS ABSOLUTAS — NO ROMPER BAJO NINGUNA CIRCUNSTANCIA
═══════════════════════════════════════════════════════════════════════════════

1. NO modifiques la lógica del Sello Irreversible más allá de añadir
   la confirmación del modal. La lógica interna de cierre no se toca.

2. NO cambies el schema del store de Zustand sin entender cada campo.
   Si necesitas añadir estado global nuevo, pregunta antes de tocar el store.

3. NO borres ni modifiques el Polo a Tierra existente en Alquimia.
   GlobalFAB es un segundo punto de acceso, no un reemplazo.

4. TODOS los datos nuevos en localStorage usan prefijo "rtg_".
   Sin excepción.

5. Si algo no compila, NO intentes arreglarlo cambiando la lógica.
   Reporta el error exacto antes de modificar nada más.

6. Los archivos de componentes que ya existen (HealthManifest, WelcomeScreen,
   etc.) NO se reescriben. Solo se integran donde indica este prompt.

7. Después de cada tarea completada, verifica en el navegador que:
   a) La app carga sin errores en consola
   b) El componente nuevo aparece visualmente como se espera
   c) Los datos se guardan correctamente en localStorage con prefijo rtg_

═══════════════════════════════════════════════════════════════════════════════
CÓMO TESTEAR CADA COMPONENTE
═══════════════════════════════════════════════════════════════════════════════

WelcomeScreen:
  → En consola del navegador: localStorage.removeItem("rtg_onboarded")
  → Recarga la página → debe aparecer el onboarding

HealthManifest:
  → En consola: localStorage.removeItem("rtg_health_manifest_accepted")
  → Ve a la tab de Alquimia → debe aparecer el manifiesto

ExportImportPanel:
  → Ve a Settings → debe verse el panel con botones Exportar/Importar
  → Click Exportar → debe descargar un JSON con tus datos rtg_*

GlobalFAB:
  → Debe verse el botón rojo flotante en TODAS las tabs
  → Click → debe abrir el protocolo de emergencia completo

ConfirmSeal:
  → Intenta cerrar el día → debe aparecer el modal de confirmación
  → Cancelar → no debe cerrarse el día
  → Confirmar → debe ejecutarse el cierre normalmente

FrutaCircadiana:
  → Debe verse en el Tracker o Códice según donde lo integraste
  → La franja del momento actual debe aparecer destacada

wellbeingDetector:
  → Para testear: registra 5 entradas con emoción "miedo" en la Matriz
  → En la 5ta, debe aparecer el mensaje de bienestar suave
  → No debe aparecer de nuevo hasta 7 días después

═══════════════════════════════════════════════════════════════════════════════
CONTEXTO TÉCNICO ADICIONAL
═══════════════════════════════════════════════════════════════════════════════

- La app usa tsParticles para partículas doradas — si algún componente
  necesita la celebración de partículas, importa desde donde ya está en uso.

- Web Audio API ya está en uso en la app — busca el patrón existente
  y sigue la misma implementación.

- Framer Motion ya está instalado — úsalo para cualquier animación nueva,
  no crees animaciones CSS custom si Framer Motion puede hacerlo.

- El Orbe de respiración ya es un componente existente — si necesitas
  un orbe animado en algún nuevo protocolo, reutiliza ese componente.

- La app tiene soporte i18n en ES + EN — si añades textos nuevos que
  el sistema i18n ya maneja, añádelos al archivo de traducciones existente.
  Si no existe sistema i18n activo, escribe los textos directamente en español.
