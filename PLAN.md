# `PLAN.md` — Road to GOAT: Arquitectura `Alquimia` & Plan Maestro P0–P2

**Fecha:** 2026-12-12  
**Repositorio Activo:** `/Users/davidrip/Documents/ME/RTG` (`https://github.com/Davidriip23/Road-To-Goat-23.git`)  
**Producción Oficial (100% Vercel):** `https://roadtogoat23.vercel.app/`

---

## 1. Contrato Técnico Innegociable

1. **Arquitectura de Datos `Alquimia` (`src/data/alchemyProtocols.ts`):**
   - Eje único: *Ingeniería del Estado Interno* con 4 subpestañas limpias en `AlquimiaTab`: **`Vagal`**, **`Qi → Shen`**, **`Kuji-in`** y **`Propósito`** (conservando acceso limpio a herramientas secundarias sin romper modales existentes como `PoloATierraModal`).
   - Puerta única `Manifiesto de Salud` persistida en `localStorage` (`<- Volver` + tecla `Escape`).
   - **`NeidanSession` (`Qi → Shen`):** Analogía de la Vela + 4 Pilares (colapsable), Checklist postural interactivo de 4 puntos con SVG lineal *Carbon & Gold* (`#D4AF37` / `#F5D061` sobre `#0B0B0D`), Temporizador guiado de 3 fases donde la **Fase 3 (Anclaje en Dan Tian Inferior, 90s)** se activa obligatoriamente al finalizar o cancelar una sesión iniciada, Acordeón de soporte nutricional pragmático + aviso de seguridad.
   - **`KujiInAnchor` (`Kuji-in`):** Botón destacado **"Ritual Pre-Foco 60s (3 Sellos: Rin → Pyō → Retsu)"**, cuadrícula de los 9 sellos con ilustraciones SVG lineales doradas (cero fotos/marcas externas, cero términos erróneos), y botón directo **"Anclaje 60s (Kuji-in)"** en `Misiones > Fricción & Deep Work`.

2. **Correcciones Críticas P0:**
   - **Calendario Lunes-Primero:** `startOffset = (new Date(year, month, 1).getDay() + 6) % 7` → en Diciembre 2026 el día `1` cae en `M` (martes), `10` en `J` (jueves) y `12` en `S` (sábado).
   - **Streak Engine Soberano Reactivo:** Alimentado en vivo desde `useRTGStore` (`habitsStatus`, `progress`, `streak`) + `readHistory()`, con valor y etiqueta centrados dentro del anillo SVG y KPIs reales (`RACHA MÁXIMA`, `DÍAS TOTALES`, `VICTORIA`).
   - **Capas y Partículas (`z-index`):** `<canvas>` de partículas en `z-index: 0; pointer-events: none`; cabecera y `<main>` en `position: relative; z-index: 10`.
   - **Splash & `EL DESTINO DEL IMPERIO`:** Splash con fondo sólido opaco `#0B0B0D` (`z-index` superior) y espaciado vertical sin solapar `"CALIBRANDO RITUAL..."`; modal `EL DESTINO DEL IMPERIO` con `padding-bottom` y scroll interno holgado sin recortar el 4.º párrafo.

3. **UX, Navegación, Teclado y Localización (P1/P2):**
   - **Tracker *Above the Fold*:** Resumen compacto (`MODO MONJE` + barra diaria) seguido inmediatamente por `BITÁCORA OPERATIVA` (hábitos accionables sin scroll en móvil y escritorio); bloques secundarios compactados/colapsables debajo; descripción visible/tooltip en `Elefante Blanco`.
   - **Barra Inferior (`#nav-bar`):** Etiquetas inactivas `10px–11px` en `#9CA3AF` (sin `opacity: 0.6`), etiqueta `Tracker` + `aria-label` en botón central, y máscara degradada fija inferior (`height: 100px; z-index: 90`) detrás de la barra (`z-index: 100`).
   - **FAB (`createPortal`):** Montado en `document.body`, posicionado en margen derecho libre (`right: 24px; bottom: 24px` en `>=768px`), oculto en `Ajustes` y `Alquimia`, y con píldoras de texto descriptivas junto a cada acción radial.
   - **Tecla `Escape` + Léxico + `Bóveda EV`:** Cierre con `Escape` en todos los modales/paneles/menús (`EL DESTINO DEL IMPERIO`, FAB radial, `EL GENIO`, `AppTour`, `LexicoModal`, `HealthManifest`); definición activa al pulsar `"Anclaje Vagal"` en Léxico; subpestaña `Parámetros` en `Bóveda EV` sin recorte horizontal.
   - **Español, Fechas `DD/MM/AAAA`, Divisa `COP` e Iconografía SVG:** Traducción de encabezados en inglés (`Registro Semanal de Signos Vitales`, `Proyector Babilonia — Multiplicador Imperial`), fechas en `DD/MM/AAAA`, montos con `COP` en `Bóveda EV` e iconografía Lucide SVG uniforme en interfaz principal.

---

## 2. Test de Aceptación Ejecutable

```bash
npm run build && node scripts/verify_plan_acceptance.mjs
```

---

## 3. Estado Paso a Paso

- [x] Paso 1: Auditar repositorio y preparar `PLAN.md`
- [ ] Paso 2: Corregir bugs críticos P0 (`Calendario`, `Streak Engine`, `Partículas`, `Splash` & `Destino del Imperio`)
- [ ] Paso 3: Construir módulo `Alquimia` unificado (`alchemyProtocols.ts`, `Vagal`, `Qi → Shen`, `Kuji-in`, `Propósito` + enlace en `Misiones`)
- [ ] Paso 4: Optimizar UX (`Tracker` *above the fold*, `#nav-bar`, FAB Portal con etiquetas, `Escape` global, Léxico y `Bóveda EV`)
- [ ] Paso 5: Unificar idioma español, fechas `DD/MM/AAAA`, divisa `COP` e iconografía Lucide SVG
- [ ] Paso 6: Compilar, verificar visualmente en navegador y desplegar en Vercel (`https://roadtogoat23.vercel.app/`)
