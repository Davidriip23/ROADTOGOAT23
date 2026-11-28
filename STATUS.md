# ESTADO DE ENTREGA: Suite Cuádruple (ABI + Metas SPEC + Sueño Bifásico + Apolo & Dioniso) + Remediación Total de Auditoría UX/UI

**Fecha:** 2026-11-27  
**Estado Local & Build:** ✅ TESTS UNITARIOS 100% + `vite build` EXITOSO (`2392` módulos, cero chunks `> 500 kB`)  
**Despliegue en Vercel:** ⏳ Listo en `dist/` — esperando inicio de sesión en el plugin oficial de Vercel (o autorización de push a GitHub) para publicar en https://roadtogoat23.vercel.app

---

## 1. Integración de los 4 Nuevos Protocolos

1. **Protocolo ABI (Tracker de Hábitos)** — [`abiTrackerEngine.js`](file:///Users/davidrip/Documents/ME/RTG/src/utils/abiTrackerEngine.js), [`TrackerTab.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/tabs/TrackerTab.jsx):
   - Regla de foco **5/25 adaptada**: tope configurable `1–5` (defecto `3`), Lista B (*Fuera de foco*) protegida y bloqueo con el mensaje exacto *"Para empezar este, suelta uno. Llegarás más lejos con pocos."*
   - **Versión mínima de 2 min** editable por hábito + botonera de 4 estados (`Completo`, `Mínimo 2m`, `Descanso`, `Saltar hoy`) donde `rest` no rompe la racha.
   - **Revisión del Elefante Blanco** (pregunta central + disparadores automáticos + acciones *Mantener / Reducir / Pausar / Archivar* sin culpa) y **Modo Mala Racha ("Vístete para la fiesta")** con 1 solo hábito ancla y ocultamiento de métricas de presión.

2. **Metas SPEC (Helene Hadsell)** — [`specGoalsEngine.js`](file:///Users/davidrip/Documents/ME/RTG/src/utils/specGoalsEngine.js), [`SpecGoalsModule.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/SpecGoalsModule.jsx), [`PropositoView.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/PropositoView.jsx):
   - Creación **Select** con validación anti-vaguedad (`< 3 palabras`) y copy honesto; autogeneración de hábitos **Project** (temporizador `2/3/5 min` + nota) y **Collect** (`+1 acción` semanal desde lunes).
   - **Expect** (`1–5` puramente observacional, 1 por día actualizable sin juicio), tarjeta rápida de **≤ 3 toques en Hoy** (`TrackerTab.jsx`), gráficos SVG de barras/línea y flujo de cierre con archivado en cascada.

3. **Protocolo de Sueño Bifásico (Segmentado)** — [`biphasicSleepEngine.js`](file:///Users/davidrip/Documents/ME/RTG/src/utils/biphasicSleepEngine.js), [`BiphasicSleepPanel.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/BiphasicSleepPanel.jsx), [`SubconscienteView.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/SubconscienteView.jsx):
   - Fases 0 a 3 (`22:00–06:00` → pasos de `15 min` en Fase 2 condicionados a `sueño ≥ 7h` y `energía ≥ 3/5` → `21:00–05:00`), bitácora de hora despierta + 12 indicadores diarios, revisión semanal, alertas de pausa inmediata (`< 6.5h` o `energía ≤ 2` en 3 días) y exportación JSON oficial.

4. **Lo Apolíneo y lo Dionisíaco** — [`apolloDionysusEngine.js`](file:///Users/davidrip/Documents/ME/RTG/src/utils/apolloDionysusEngine.js), [`ApolloDionysusModule.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/ApolloDionysusModule.jsx):
   - **Ritual de Decisión Dual** en `CodexTab.jsx` (con pausa de enfriamiento de 24h), detector *"¿Cuál me domina hoy?"* + registro dual en `MentalidadView.jsx` y `NightCheckin.jsx` con alerta si una columna queda vacía 3 días seguidos.

---

## 2. Remediación Completa de `auditoria_roadtogoat23.md` (P0 + P1 + P2)

- **P0 #1 (`Manifiesto de Salud`):** Botón visible `← Volver` + tecla `Escape` en [`HealthManifest.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/HealthManifest.jsx).
- **P0 #2 (`El Léxico del Soberano`):** Z-index aislado (`1000010`), `pointerEvents: auto`, cierre en 1 clic, clic en backdrop y `Escape` en [`LexicoModal.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/LexicoModal.jsx).
- **P0 #3 (`" + "` en Ikigai):** Eliminada la concatenación huérfana en `Onboarding.jsx` y añadida sanitización retroactiva en `useRTGStore.js` y `TrackerTab.jsx`.
- **P0 #4 (`Anclaje Vagal Matutino`):** Restringido estrictamente a `05:00–11:59` y persistido en `rtg_last_ritual_date` tanto al completar como al saltar.
- **P1 #5 (Onboarding < 30s):** Nuevo [`Onboarding.jsx`](file:///Users/davidrip/Documents/ME/RTG/src/components/Onboarding.jsx) de **3 pasos rápidos** con botón `SALTAR AL TRACKER →` siempre visible y cero cascada de modales al entrar.
- **P1 #6, #7, #8 (Contraste WCAG, FAB/Nav y Transiciones):** Texto `#0B0B0D` en todas las pestañas/botones dorados, `paddingBottom: 168px` + `FABGenioHub` despejado, contenedor ampliado a `640px` y animaciones reducidas a `140–150ms` sin opacidad `0` inicial.
- **P2 #9–#12 (Splash, Truncados, COP/es-CO y Duplicados):** Gap limpio en Splash/Loader, etiquetas concisas sin truncado en `Capital` y `Misiones`, ejemplos monetarios adaptados a `COP` (`ej. 3500000`), fecha visible `DD/MM/YYYY`, `Contrato Semanal` unificado en `Mes > Revisiones`, tema unificado como `⚜️ Carbon & Gold` y header `HTTP-Referer` apuntando a `https://roadtogoat23.vercel.app` (cero Netlify).
