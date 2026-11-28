# PLAN DE IMPLEMENTACIÓN: Suite Cuádruple RTG (Protocolo ABI + Metas SPEC + Sueño Bifásico + Apolíneo & Dionisíaco)

## 1. Diagnóstico y Arquitectura de Producto
Integración nativa en **Road To GOAT (RTG)** (`React 18 + Vite + Zustand + localStorage/Firebase`, cero dependencias nuevas) de los 4 protocolos:

1. **Protocolo ABI: Reglas de Diseño del Tracker de Hábitos** (`src/utils/abiTrackerEngine.js`, `src/store/useRTGStore.js`, `src/tabs/TrackerTab.jsx`):
   - **Regla de foco 5/25 adaptada:** Tope configurable `max_active` (defecto `3`, rango `1–5`). Los hábitos no activos viven en **Lista B (Fuera de foco)** o pausados/archivados. Al intentar activar uno superando `max_active`, se bloquea con el mensaje exacto: *"Para empezar este, suelta uno. Llegarás más lejos con pocos."*
   - **Ciclo diario y Versión Mínima (2 min):** Cada hábito expone su `minimum_version` editable/predeterminada. Estados de check-in: `done`, `minimum`, `rest`, `skipped`. Hasta `rest_days_per_week` (defecto `1`, rango `0–2`) no rompen la racha ni penalizan el cierre.
   - **Revisión del Elefante Blanco:** Pregunta central *"Si hoy no tuviera este hábito, ¿lo elegiría?"*. Disparadores automáticos (`< 30%` durante 3 semanas seguidas, `5 skipped` seguidos, o calificación `"me pesa"`). Decisiones sin culpa: `keep`, `reduce`, `pause`, `archive`.
   - **Modo Mala Racha ("Vístete para la fiesta"):** Activación manual o sugerida tras `3` días sin check-in. Reduce Hoy a **1 hábito ancla** en su versión mínima, oculta rachas/estadísticas de presión, cuida el acabado y sugiere volver al plan normal tras `7` días con check-in.

2. **Metas SPEC (Select · Project · Expect · Collect — Helene Hadsell)** (`src/utils/specGoalsEngine.js`, `src/components/SpecGoalsModule.jsx`, `src/components/PropositoView.jsx`, `src/tabs/TrackerTab.jsx`):
   - **Select:** Creación con título, resultado medible (validación anti-vaguedad `< 3 palabras` con aviso y ejemplos), fecha límite opcional, afirmación opcional y `metaSemanalCollect >= 1`. Copy honesto explícito: visualizar es herramienta de enfoque; el progreso real lo mide Collect. Genera automáticamente los hábitos vinculados `project` (diario) y `collect` (semanal).
   - **Hoy (≤ 3 toques):** Tarjeta rápida en `TrackerTab.jsx` y vista detallada en `PropositoView.jsx`:
     1. **Project:** 1 toque para cumplido o temporizador 2–5 min + nota opcional.
     2. **Expect:** Selector `1–5` de certeza (1 por día, actualizable, informativo sin juicio ni mensajes negativos) + afirmación visible.
     3. **Collect:** Botón `+1 acción` (+ nota opcional) y barra semanal (`X de Y esta semana`, semana inicia lunes).
   - **Resumen, Métricas y Cierre:** `% Project` últimos 30 días, gráfico SVG de barras de `Collect` vs meta semanal, línea SVG de tendencia de `Expect`, racha de días `Project` y semanas `Collect`, y modal de cierre (`lograda` / `no_lograda` / `archivada` con archivado en cascada de sus hábitos y resumen de datos propios).

3. **Protocolo: Sueño Bifásico (Segmentado)** (`src/utils/biphasicSleepEngine.js`, `src/components/BiphasicSleepPanel.jsx`, `src/components/SubconscienteView.jsx`):
   - **Regla de oro:** Total dormido `≥ 7 h`. Duración 5–6 semanas.
   - **4 Fases secuenciales (sin mezclar Fase 1 y 2):** Fase 0 Línea Base (días 1–3) → Fase 1 Adaptación (`22:00–02:00` sueño 4h, `02:00–03:00` hora despierta, `03:00–06:00` sueño 3h; extensión opcional a `06:30`) → Fase 2 Adelanto gradual (`15 min` cada 2–3 días de `22:00` a `21:00` solo si `promedio sueño ≥ 7h` y `energía ≥ 3/5`) → Fase 3 Mantenimiento (`21:00–01:00` / `01:00–02:00` / `02:00–05:00`).
   - **Hora despierta + 12 Hábitos diarios + Recordatorios dinámicos por fase + Revisión dominical + Reglas de pausa inmediata** (`promedio < 6.5h` 3 días seguidos, `energía ≤ 2` 3 días seguidos, `3 semanas sin mejora`, somnolencia al conducir o rumiación) + Export/Import del esquema JSON oficial.

4. **Lo Apolíneo y lo Dionisíaco en tu Vida Diaria (Nietzsche práctico)** (`src/utils/apolloDionysusEngine.js`, `src/tabs/CodexTab.jsx`, `src/components/MentalidadView.jsx`, `src/components/NightCheckin.jsx`):
   - **Matiz filosófico honesto:** Interpretación práctica de *El nacimiento de la tragedia* (1872), tensión creativa entre forma/límites (Apolo) y vitalidad/emoción sin filtro (Dioniso), con advertencia honesta contra excesos destructivos o rigidez fría.
   - **Ritual de Decisión Dual (en `CodexTab.jsx`):** Dioniso detecta (*¿qué siente el cuerpo: miedo, entusiasmo, rechazo?*) y Apolo decide (*evidencia, opciones y consecuencias*), con botón de pausa de 24h si hay enojo o impulso de acción si hay sobreanálisis.
   - **Brújula "¿Cuál me domina hoy?" + Registro Diario Dual (en `MentalidadView.jsx` y `NightCheckin.jsx`):** Anotar al cierre del día **1 momento Apolíneo** y **1 momento Dionisíaco**, detectando automáticamente si una columna lleva `≥ 3` días vacía.

---

## 2. Contrato Técnico Estricto

### Claves `localStorage` (prefijo `rtg_*` compatible con backup/sync en `firebase.js`)
- `rtg_abi_settings`: `{ max_active: 3, rest_days_per_week: 1, low_compliance_pct: 30, suggest_drop_weeks: 3, low_streak_days_trigger: 3, low_streak_mode: false, anchor_habit_id: null, low_streak_started_at: null }`
- `rtg_abi_habit_meta`: `{ [habitId]: { status: 'active'|'backlog'|'paused'|'archived', minimum_version: string, priority_rank: number, feels_heavy?: boolean } }`
- `rtg_abi_checkins`: `{ [dateStr]: { [habitId]: 'done'|'minimum'|'rest'|'skipped' } }`
- `rtg_abi_reviews`: `Array<{ id, habit_id, period: 'weekly'|'monthly', date, decision: 'keep'|'reduce'|'pause'|'archive' }>`
- `rtg_spec_goals`: `Array<Goal>`
- `rtg_spec_habits`: `Array<SpecHabit>`
- `rtg_spec_logs`: `Array<SpecLog>`
- `rtg_spec_checkins`: `Array<SpecCheckin>`
- `rtg_biphasic_state`: `{ active: boolean, phaseId: 'baseline'|'fase1'|'fase2'|'fase3', phase2Step: 0..4, startDate: string, pausedReason: string|null, logs: Record<dateStr, BiphasicDayLog> }`
- `rtg_apollo_dionysus_logs`: `Array<{ date, apollonian: string, dionysian: string, dominantCheck?: string }>`
- `rtg_apollo_dionysus_decisions`: `Array<{ id, date, title, dionysianFeeling, apollonianEvidence, synthesis, wait24hUntil?: string }>`

---

## 3. Checklist Atómico de Ejecución

- [x] **Paso 1:** Crear `PLAN.md` con contrato técnico y criterios de aceptación.
- [x] **Paso 2:** Implementar motores puros (`abiTrackerEngine.js`, `specGoalsEngine.js`, `biphasicSleepEngine.js`, `apolloDionysusEngine.js`) y suite de pruebas unitarias `scripts/test_protocols_suite.js`.
- [x] **Paso 3:** Extender `src/store/useRTGStore.js` con acciones y sincronización de los 4 módulos + sanitización de `Ikigai` (`" + "`).
- [x] **Paso 4:** Actualizar `src/tabs/TrackerTab.jsx` con Protocolo ABI (tope 5/25, Lista B Fuera de foco, check-in `done/minimum/rest/skipped`, Revisión del Elefante Blanco, Modo Mala Racha) + Tarjeta rápida Hoy de Metas SPEC (≤ 3 toques).
- [x] **Paso 5:** Crear `src/components/SpecGoalsModule.jsx` e integrarlo en `src/components/PropositoView.jsx`.
- [x] **Paso 6:** Crear `src/components/BiphasicSleepPanel.jsx` e integrarlo en `src/components/SubconscienteView.jsx`.
- [x] **Paso 7:** Integrar **Lo Apolíneo y lo Dionisíaco** en `src/tabs/CodexTab.jsx`, `src/components/MentalidadView.jsx` y `src/components/NightCheckin.jsx`.
- [x] **Paso 8:** Aplicar lote completo de fixes P0, P1 y P2 de `auditoria_roadtogoat23.md` (Manifiesto de Salud con Volver/Escape, `LexicoModal` clic directo, Ikigai sin `" + "`, Ritual Matutino solo 05:00–11:59, Onboarding relámpago de 3 pasos, contraste WCAG `#0B0B0D` en oro, holgura inferior 168px + FAB lateralizado, transiciones 140ms, cero truncados, formato `COP`/`es-CO` y unificación en `Mes`/`Ajustes`).
- [ ] **Paso 9:** Desplegar en producción en **Vercel** (`roadtogoat23.vercel.app`) tras conectar sesión en Vercel Plugin.

---

## 4. Test de Aceptación Único y Ejecutable
```bash
node scripts/test_protocols_suite.js && node scripts/test_financial_suite.js && npm run build
```
