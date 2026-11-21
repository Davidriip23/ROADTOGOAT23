# ⚜️ ROAD TO GOAT (RTG) - EL MANUAL MAESTRO DEFINITIVO
## *Sistema Operativo de Autosoberanía (SSOS)*

Este manual técnico y filosófico consolida la esencia, la arquitectura, los componentes del código y la guía de publicación en tiendas de la aplicación de alto rendimiento personal **Road to GOAT (RTG)**.

---

## 📖 ÍNDICE
1. [La Filosofía y el Branding de RTG](#-1-la-filosofía-y-el-branding-de-rtg)
2. [Arquitectura del Sistema y Tecnologías](#-2-arquitectura-del-sistema-y-tecnologías)
3. [Anatomía de los Módulos y Funcionalidades](#-3-anatomía-de-los-módulos-y-funcionalidades)
   - [🎬 Splash Opening & Inicialización](#-splash-opening--inicialización)
   - [🧠 Neuro-Hábitos & Matriz Neuronal](#-neuro-hábitos--matriz-neuronal)
   - [🚨 Cámara de Alquimia & Escudo de Racha](#-cámara-de-alquimia--escudo-de-racha)
   - [💰 Imperio Capital & Proyección Soberana](#-imperio-capital--proyección-soberana)
4. [Guía Completa de Despliegue y Publicación en Tiendas](#-4-guía-completa-de-despliegue-y-publicación-en-tiendas)
5. [Manual del Desarrollador Local](#-5-manual-del-desarrollador-local)

---

## 1. LA FILOSOFÍA Y EL BRANDING DE RTG

**Road to GOAT (RTG)** no es una aplicación de productividad genérica ni una plantilla financiera ordinaria. Es un **Sistema Operativo de Autosoberanía (SSOS)**. Ha sido diseñado específicamente para individuos de alto rendimiento que buscan cerrar la brecha entre la serenidad mental profunda y la acumulación de poder económico.

```
                  ┌───────────────────────────────┐
                  │      ROAD TO GOAT (RTG)       │
                  └───────────────┬───────────────┘
                                  │
         ┌────────────────────────┴────────────────────────┐
         ▼                                                 ▼
🧠 SOBERANÍA INTERIOR                             💰 RIQUEZA EXTERIOR
Alquimia Mental y Somática                      Imperio Capital y Finanzas
(Polo a Tierra / Resiliencia)                  (Plan Babilonia / Bola de Nieve)
```

### 💎 Identidad de Marca
*   **Eslogan**: *Soberanía Interior, Riqueza Exterior.*
*   **Categoría**: *Self-Sovereignty Operating System (SSOS)*.
*   **Alineación Estética**:
    *   **Oscuridad Absoluta**: Fondos de negro carbón (`#0B0B0C`) para mitigar la fatiga visual y proyectar un entorno premium y militarmente enfocado.
    *   **Oro Cepillado**: Acentos dorados (`var(--gold-mid) = #D4A853`, `var(--gold-light) = #F3D9A4`) que representan abundancia, estatus y legado personal.
    *   **Verde Esmeralda**: Indicadores de éxito (`#10B981`) que evocan salud, crecimiento e Imperio.
*   **Enfoque Psicológico**: El software no utiliza notificaciones invasivas ni recompensas baratas de gamificación. Funciona bajo un principio de autodisciplina estoica: la satisfacción de cerrar el día y la autocalibración somática cuando el usuario "se sale de casillas".

---

## 2. ARQUITECTURA DEL SISTEMA Y TECNOLOGÍAS

El proyecto está diseñado bajo una arquitectura limpia de desarrollo web moderno utilizando **React + Vite**, asegurando un empaquetado ultra ligero y una compatibilidad total para correr offline.

### 📂 Estructura de Carpetas del Proyecto
```
RTG/
├── .netlify/              # Configuraciones de despliegue y variables de Netlify
├── dist/                  # Distribución compilada para producción
├── public/                # Recursos estáticos
│   ├── favicon.png        # Ícono oficial de la aplicación
│   └── OPEN_RTG1.png      # Imagen oficial del splash opening
├── src/
│   ├── assets/            # Estilos y recursos dinámicos
│   ├── components/        # Componentes UI reutilizables
│   ├── tabs/              # Las pantallas o pestañas core de la app
│   │   ├── AlquimiaTab.jsx # Cámara de Alquimia (Respiración/Polo a Tierra)
│   │   ├── BalanzTab.jsx   # Imperio Capital (Finanzas/Plan Babilonia)
│   │   ├── TrackerTab.jsx  # Neuro-Hábitos (Tracker de Hábitos y Cierre)
│   │   └── ...            # Otras pestañas de la aplicación
│   ├── App.jsx            # Punto de entrada de React e inicialización
│   ├── index.css          # Diseño del sistema, variables HSL y clases globales
│   └── main.jsx           # Renderizado en el DOM de React
├── index.html             # Esqueleto HTML5 principal
├── package.json           # Dependencias y scripts npm
└── vite.config.js         # Configuración del empaquetador Vite
```

### ⚡ Tecnologías Core
1.  **Vite 5**: Configurado para compilaciones instantáneas de desarrollo y bundles de producción optimizados de alto rendimiento.
2.  **React 18**: Programación declarativa y gestión reactiva de estados locales.
3.  **Framer Motion**: Motor de animaciones físicas fluidas para transiciones de pestañas, modales y el comportamiento expansivo del **Breathing Orb**.
4.  **Lucide React**: Biblioteca de vectores icónicos minimalistas de alta resolución.
5.  **Vanilla CSS**: Diseño adaptativo optimizado para dispositivos móviles bajo variables semánticas personalizadas.
6.  **LocalStorage**: Motor de persistencia del lado del cliente. El software es **100% privado y seguro** (Opción B), no realiza llamadas externas a APIs y mantiene los datos del usuario en el sandbox del dispositivo.

---

## 3. ANATOMÍA DE LOS MÓDULOS Y FUNCIONALIDADES

### 🎬 Splash Opening & Inicialización
Ubicado en `src/App.jsx`, controla la primera impresión del usuario al abrir el software:
*   **Comportamiento**: Muestra el logotipo de alta resolución `OPEN_RTG1.png` centrado en la pantalla.
*   **Micro-animaciones**: Utiliza Framer Motion para realizar un escalado suave (`animate={{ scale: [0.95, 1] }}`) y un efecto de brillo dorado difuso de fondo.
*   **Cita Inspiradora**: Al pie del logotipo se renderiza de forma aleatoria una frase dorada del estoicismo u optimización personal.

---

### 🧠 Neuro-Hábitos & Matriz Neuronal
Ubicado en `src/tabs/TrackerTab.jsx`, gestiona la disciplina diaria:
1.  **Listado de Cargas Cognitivas (Hábitos)**: Permite añadir, editar y completar tareas diarias personalizadas.
2.  **Ritual: Cierre del Día (✦)**:
    *   Un botón destacado en la cabecera que bloquea el progreso actual de cumplimiento.
    *   Una vez presionado, almacena el porcentaje final en el historial de `localStorage` para el día corriente y marca la jornada como *clausurada*.
3.  **Matriz Neuronal (Weekly Sparkline)**:
    *   Un gráfico de barras dinámico en tiempo real que recupera los registros históricos de los últimos 7 días.
    *   **Código de Colores Semánticos**:
        *   🟩 **Verde Esmeralda (`>= 80%`)**: Día Élite. Disciplina militar.
        *   🟨 **Oro Templado (`50% - 79%`)**: Consistencia sólida.
        *   ⬜ **Humo Oscuro (`< 50%`)**: Zona de alerta / complacencia.

---

### 🚨 Cámara de Alquimia & Escudo de Racha
Ubicado en `src/tabs/AlquimiaTab.jsx`, unifica la resiliencia mental y somática.

#### 1. Reproductor de Respiración Vagal (Breathing Orb Player)
Un state-machine basado en intervalos de tiempo para tres disciplinas clave:
*   **Respiración de Resonancia (5s inhalar / 5s exhalar)**: Para coherencia cardíaca.
*   **Respiración Box (4s inhalar / 4s retener / 4s exhalar / 4s retener)**: Usada por Fuerzas Especiales para enfoque en crisis.
*   **Respiración de Reseteo 4-7-8 (4s inhalar / 7s retener / 8s exhalar)**: Estimulador directo del nervio vago y reductor de ansiedad.
*   *El Orb de luz dorada se contrae y expande físicamente usando Framer Motion emparejado con las instrucciones textuales de la respiración activa.*

#### 2. Protocolo Polo a Tierra (Emergency Somatic Reset)
Diseñado como un disyuntor psicológico de tres pasos cuando el usuario experimenta ira o impulsos destructivos:
*   **Paso 1: Choque Térmico (Somático)**: Guía para realizar sumersión facial en agua fría o hielo (reflejo de inmersión mamífero) para inducir bradicardia fisiológica inmediata.
*   **Paso 2: Anclaje Cognitivo 5-4-3-2-1**: Cuestionarios interactivos donde el usuario debe registrar:
    *   5 cosas que ve a su alrededor.
    *   4 cosas físicas que puede tocar.
    *   3 sonidos reales del ambiente.
    *   2 olores detectables.
    *   1 emoción que decida adoptar.
    *   *Esto obliga al cerebro a mover la carga de procesamiento de la amígdala reactiva hacia la corteza prefrontal analítica.*
*   **Paso 3: Respiración de Reseteo (Vagal)**: Tres ciclos guiados de respiración 4-7-8 integrados en la pantalla de emergencia.

#### 🛡️ Recompensa: El Escudo de Racha (Streak Shield)
> [!IMPORTANT]
> Completar con éxito los 3 pasos del protocolo Polo a Tierra ejecuta una función especial que **reescribe el progreso diario en el almacenamiento local fijándolo al 100% y bloqueando el Cierre del Día**. Esto actúa como un escudo que premia al usuario por auto-regularse antes de romper su racha de disciplina.

#### 3. Alquimia Mental (Regla de Buffett)
*   **Concepto**: Mecanismo de reconfiguración cognitiva.
*   **Uso**: Ante una crisis, el usuario digita la adversidad y el sistema le exige registrar **exactamente 3 beneficios u oportunidades de aprendizaje concretos** derivados del hecho.
*   **Persistencia**: Se almacena localmente en la base de datos `rtg_buffett_reframes` y se visualiza en la "Biblioteca de Resiliencia" personal.

---

### 💰 Imperio Capital & Proyección Soberana
Ubicado en `src/tabs/BalanzTab.jsx`, enfocado en la soberanía económica.

#### 1. Checkbox Interactivo de Gastos Fijos
*   Permite desglosar las responsabilidades mensuales.
*   Cada gasto cuenta con un interruptor circular táctil que al activarse pinta el ítem en verde y tacha el valor.
*   **Control de Reset Mensual Inteligente**:
    *   El estado de gastos cubiertos se archiva bajo claves indexadas por año y mes (ej. `2026-05`).
    *   Al transcurrir un nuevo mes del sistema, la interfaz vacía automáticamente los checks, guardando el histórico de meses anteriores y reiniciando el trackeo de obligaciones del mes corriente.

#### 2. Panel Metrificado
Muestra de forma dinámica:
*   **Barra de Progreso Dorada**: Porcentaje y total de dinero cubierto (ej. *"Gastos Fijos Cubiertos: 3 de 5 ($600 de $1200)"*).
*   **Insignia Élite de Deuda Cubierta**: Si los gastos fijos pagados llegan al 100%, se despliega una insignia resplandeciente con un marco de doble borde dorado.

#### 3. Motor de Proyección Financiera (Efecto Bola de Nieve)
Calcula y simula la economía del usuario a 12 meses utilizando el algoritmo Bola de Nieve:
*   Mientras existan deudas activas (`deudas > 0`), simula el pago progresivo de las mismas.
*   Una vez que el remanente de deuda llega a cero (`dr === 0`), la capacidad de pago mensual que se usaba para la deuda se redirige de forma automática al fondo de ahorro/inversión acumulado, aplicando una tasa de interés compuesto anual del **5%** (capitalizado mensualmente a `0.416%`).
*   Esto le muestra visualmente al usuario el impacto exponencial de erradicar deudas rápido.

#### 4. Drawer Plan Babilonia
Un popover modal descriptivo que expone de forma sintética las leyes del clásico financiero *"El hombre más rico de Babilonia"*:
1.  **Págate a ti mismo primero**: El diezmo sagrado del 10% de todos tus ingresos antes de pagar a cualquier tercero.
2.  **Haz que el oro trabaje**: Inversión inteligente y efecto de interés compuesto.
3.  **Protege tus tesoros**: Evitar fraudes y el dinero fácil.
4.  **Haz de tu morada una inversión rentable**.
5.  **Asegura ingresos futuros**.
6.  **Aumenta tu capacidad de ganar**: Capacitación constante.

---

## 4. GUÍA COMPLETA DE DESPLIEGUE Y PUBLICACIÓN EN TIENDAS

---

### 🌐 Fase 1: Hosting y URL Segura (Netlify)
Tu aplicación ya cuenta con vinculación directa al servidor seguro de Netlify mediante el `siteId` especificado en el archivo `.netlify/state.json`.

*   **Comando de Compilación**: `npm run build`
*   **Carpeta de Distribución**: `dist`
*   **Actualizaciones Automáticas**: Cada vez que subas cambios al código web y ejecutes el comando de publicación de producción, los teléfonos de tus usuarios se actualizarán de forma instantánea sin requerir una nueva aprobación en Apple o Google.

---

### 💡 Fase 2: Ruta Elegida - PWABuilder (Wrapper de Microsoft)
Es la ruta más veloz para empaquetar tu app web híbrida.

#### **Requisitos de Registro y Costos**
1.  **Google Play Developer Account (Android)**:
    *   **Costo**: **$25 USD** (Pago único).
    *   **Registro**: [Google Play Console](https://play.google.com/console/signup).
    *   **Requisito de Testers**: Cuentas personales creadas después de Noviembre de 2023 requieren realizar una fase de pruebas cerrada con **20 personas durante al menos 14 días ininterrumpidos** antes de poder lanzar la aplicación a producción.
2.  **Apple Developer Program (iOS)**:
    *   **Costo**: **$99 USD** (Suscripción anual).
    *   **Registro**: [Apple Developer Portal](https://developer.apple.com/programs/).
    *   **Hardware Requerido**: Es **obligatorio** tener acceso a una computadora Mac con macOS y Xcode instalado para firmar el archivo binario y subirlo.

---

#### **Paso a Paso de Compilación y Subida**

#### **Para Google Play (Android)**
1.  Visita [PWABuilder.com](https://www.pwabuilder.com/).
2.  Coloca la URL segura de tu app de Netlify: `https://road-to-goat-333.netlify.app` y presiona **Start**.
3.  Una vez completado el test, haz clic en **Package for Stores**.
4.  En la tarjeta de **Google Play**, selecciona **Generate Package**.
5.  Configura las opciones básicas del paquete nativo:
    *   **Package ID**: `com.roadtogoat.app`
    *   **App Name**: `Road to GOAT`
    *   **Version Code / Name**: `1.0.0`
6.  **Descarga el archivo ZIP**. Adentro encontrarás:
    *   El archivo `.aab` (Android App Bundle).
    *   El archivo de firma digital (`signing-key.keystore`). *Consérvalo en un lugar seguro; lo necesitarás para subir futuras actualizaciones a la consola de Google.*
7.  Ve a tu consola de Google Play, crea una nueva aplicación, carga el archivo `.aab`, diseña tu ficha de tienda con capturas de pantalla de la app corriendo en móvil, y envíalo al track de pruebas/producción.

#### **Para Apple App Store (iOS)**
1.  En la misma interfaz de **PWABuilder**, ve a la sección de **Apple** y haz clic en **Generate Package**.
2.  Descarga el archivo ZIP que contiene la estructura completa de un proyecto nativo de **Xcode**.
3.  **Abre el proyecto de Xcode** en una computadora Mac.
4.  En el menú de configuraciones generales del proyecto (*Signing & Capabilities*), marca la casilla de **Automatically manage signing** (Gestionar firmas automáticamente) y conecta tu cuenta de Desarrollador de Apple.
5.  En el menú superior de Xcode, selecciona el dispositivo genérico *Any iOS Device* y haz clic en **Product > Archive**.
6.  Xcode procesará los archivos y compilará tu binario de producción. Al finalizar, se abrirá la ventana de *Organizer*.
7.  Haz clic en **Distribute App**, selecciona **App Store Connect > Upload** y continúa el asistente. Xcode firmará digitalmente el paquete y lo enviará a los servidores de Apple.
8.  Ingresa a [App Store Connect](https://appstoreconnect.apple.com/), selecciona tu aplicación, rellena la ficha descriptiva y políticas de privacidad, vincula la compilación enviada en el paso anterior y haz clic en **Enviar para revisión de App**.

---

### 🚀 Alternativa Futura: Capacitor (Migración Nativa Completa)
Si en el futuro deseas que la app funcione de forma nativa e independiente de internet para los archivos principales (Offline puro), puedes instalar Capacitor ejecutando:

```bash
# 1. Instalar la CLI core
npm install @capacitor/core @capacitor/cli

# 2. Inicializar la app nativa
npx cap init "Road to GOAT" "com.roadtogoat.app" --web-dir=dist

# 3. Añadir plataformas nativas
npm install @capacitor/android @capacitor/ios
npx cap add android
npx cap add ios

# 4. Sincronizar compilados React (dist) hacia Android/iOS nativos
npm run build
npx cap sync

# 5. Abrir en entornos de desarrollo oficiales
npx cap open android   # Abre Android Studio
npx cap open ios       # Abre Xcode en macOS
```

---

## 5. MANUAL DEL DESARROLLADOR LOCAL

Para realizar mantenimiento técnico, añadir nuevos hábitos o editar fórmulas matemáticas en tu computadora:

### ⚙️ Comandos del Sistema
*   **Servidor de Desarrollo Local**: Corre la aplicación en tiempo real en la dirección local `http://localhost:5173/`:
    ```bash
    npm run dev
    ```
*   **Compilador de Producción**: Valida errores sintácticos, optimiza dependencias y genera el bundle estático en `/dist`:
    ```bash
    npm run build
    ```
*   **Previsualizador Local de Producción**: Levanta un servidor local simulando exactamente el comportamiento y rendimiento del archivo compilado final:
    ```bash
    npm run preview
    ```

### 🧠 Políticas de Mantenimiento de Código
*   **Variables de Diseño CSS**: Los colores principales de la aplicación se controlan de forma centralizada en `src/index.css` a través de variables CSS como `--gold-mid`, `--gold-light`, y `--background-black`. Cualquier rediseño global debe realizarse alterando únicamente estas definiciones clave.
*   **Estado Local Persistente**: Para asegurar la robustez de los datos locales en `localStorage`, todas las claves empleadas por la aplicación están prefijadas con el string `rtg_` (ej. `rtg_buffett_reframes`, `rtg_closed_days`, `rtg_fixed_expenses`). Al realizar modificaciones en los states de carga, respeta siempre este prefijo para evitar colisiones con otras apps web.
