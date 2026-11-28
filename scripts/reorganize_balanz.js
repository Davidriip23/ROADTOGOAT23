// scripts/reorganize_balanz.js
import fs from 'node:fs';

const filePath = 'src/tabs/BalanzTab.jsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Find the start of view === 'dash'
const dashStart = content.indexOf("{view === 'dash' && (");
if (dashStart === -1) {
  console.error("Could not find view === 'dash'");
  process.exit(1);
}

// Find the end of view === 'dash'
const viewSecMarker = "{/* Vistas Secundarias (Formularios y Gestiones) */}";
const dashEnd = content.indexOf(viewSecMarker);
if (dashEnd === -1) {
  console.error("Could not find viewSecMarker");
  process.exit(1);
}

const beforeDash = content.substring(0, dashStart);
const dashSection = content.substring(dashStart, dashEnd);
const afterDash = content.substring(dashEnd);

// Delimiters
const markers = [
  { key: 'meses_kpi_botones', start: '{/* Selector de Meses */}', end: '{/* 🎯 ALERTA Y GESTIÓN DÍA 1 DE CADA MES */}' },
  { key: 'alerta_dia1_presupuesto', start: '{/* 🎯 ALERTA Y GESTIÓN DÍA 1 DE CADA MES */}', end: '{/* Plan Babilonia Detallado */}' },
  { key: 'babilonia_plan', start: '{/* Plan Babilonia Detallado */}', end: '{/* ─── UPGRADE: GASTOS FIJOS INTERACTIVOS CON CHECKMENSUAL ─── */}' },
  { key: 'gastos_fijos', start: '{/* ─── UPGRADE: GASTOS FIJOS INTERACTIVOS CON CHECKMENSUAL ─── */}', end: '{/* Deudas Activas */}' },
  { key: 'deudas_snowball', start: '{/* Deudas Activas */}', end: '{/* 💼 FUENTES DE INGRESOS MENSUALES */}' },
  { key: 'fuentes_ingresos', start: '{/* 💼 FUENTES DE INGRESOS MENSUALES */}', end: '{/* 🔍 DETECTOR DE FUGAS DE GASTOS */}' },
  { key: 'detector_fugas', start: '{/* 🔍 DETECTOR DE FUGAS DE GASTOS */}', end: '{/* 📈 PROYECCIÓN IMPERIAL A 5 AÑOS */}' },
  { key: 'proyeccion_5a', start: '{/* 📈 PROYECCIÓN IMPERIAL A 5 AÑOS */}', end: '{/* 📈 BABYLON PROJECTOR — La Calculadora del Imperio */}' },
  { key: 'movimientos_recientes', start: '{/* Movimientos Recientes */}', end: '{/* Frase / Tip */}' }
];

const blocks = {};
for (const m of markers) {
  const sIdx = dashSection.indexOf(m.start);
  const eIdx = dashSection.indexOf(m.end);
  if (sIdx === -1 || eIdx === -1) {
    console.error(`Missing marker: ${m.key} (start: ${sIdx}, end: ${eIdx})`);
    process.exit(1);
  }
  blocks[m.key] = dashSection.substring(sIdx, eIdx).trim();
}

// Find Frase/Tip
const fraseStart = dashSection.indexOf('{/* Frase / Tip */}');
const lastDivDash = dashSection.lastIndexOf('</div>\n      )}');
if (fraseStart === -1 || lastDivDash === -1) {
  console.error("Could not find frase or lastDivDash");
  process.exit(1);
}
blocks['frase_tip'] = dashSection.substring(fraseStart, lastDivDash).trim();

console.log("All blocks successfully extracted!");

// Reconstruct dashSection with modular subtabs (Style of Alquimia)
const newDashSection = `{view === 'dash' && (
        <div className="animate-fadeIn" style={{
          maxHeight: 'calc(100vh - 200px)',
          overflowY: 'auto',
          paddingRight: '4px',
          borderRadius: 'var(--radius-lg)',
          border: theme === 'light' ? '1px solid rgba(212,168,83,0.25)' : '1px solid var(--black-border)',
          padding: '16px',
          background: theme === 'light' ? 'rgba(255, 255, 255, 0.75)' : 'linear-gradient(180deg, rgba(20,20,25,0.4) 0%, rgba(10,10,12,0.6) 100%)',
          boxShadow: theme === 'light' ? '0 10px 30px rgba(0,0,0,0.04)' : 'inset 0 0 20px rgba(0,0,0,0.8)',
          boxSizing: 'border-box'
        }}>

          {/* ⚜️ SUBTAB BAR MODULAR (Estilo Alquimia) */}
          <div 
            id="balanz-subtab-bar" 
            className="subtab-container" 
            style={{ 
              display: 'flex', 
              gap: '6px', 
              overflowX: 'auto', 
              paddingBottom: '8px', 
              marginBottom: '16px', 
              WebkitOverflowScrolling: 'touch' 
            }}
          >
            {BALANZ_SUBTABS.map(t => (
              <button 
                key={t.id} 
                id={\`balanz-subtab-\${t.id}\`}
                onClick={() => setBalanzSub(t.id)} 
                className={\`btn-tab \${balanzSub === t.id ? 'active' : ''}\`}
                style={{ flex: '0 0 auto', minWidth: '95px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* ─── 1. SUBTAB: RESUMEN & FLUJO ─── */}
          {balanzSub === 'resumen' && (
            <div id="balanz-view-resumen" className="animate-fadeIn">
              ${blocks['meses_kpi_botones']}

              ${blocks['fuentes_ingresos']}

              ${blocks['babilonia_plan']}

              ${blocks['movimientos_recientes']}

              ${blocks['frase_tip']}
            </div>
          )}

          {/* ─── 2. SUBTAB: DEFENSA & FUGAS ─── */}
          {balanzSub === 'defensa' && (
            <div id="balanz-view-defensa" className="animate-fadeIn">
              ${blocks['alerta_dia1_presupuesto']}

              ${blocks['gastos_fijos']}

              ${blocks['detector_fugas']}

              ${blocks['deudas_snowball']}
            </div>
          )}

          {/* ─── 3. SUBTAB: BABILONIA & PROYECCIÓN ─── */}
          {balanzSub === 'babilonia' && (
            <div id="balanz-view-babilonia" className="animate-fadeIn">
              {/* 📈 BABYLON PROJECTOR — La Calculadora del Imperio */}
              <BabylonProjector />

              ${blocks['proyeccion_5a']}
            </div>
          )}

          {/* ─── 4. SUBTAB: ESCALERA DEL IMPERIO ─── */}
          {balanzSub === 'escalera' && (
            <div id="balanz-view-escalera" className="animate-fadeIn">
              {/* 🏰 ESCALERA DEL IMPERIO — Get Rich, Stay Rich */}
              <EmpirePhasesRoadmap />
            </div>
          )}

          {/* ─── 5. SUBTAB: BÓVEDA EV ─── */}
          {balanzSub === 'boveda_ev' && (
            <div id="balanz-view-boveda_ev" className="animate-fadeIn">
              {/* ⚖️ BÓVEDA DE DECISIONES & EV — Bill Benter */}
              <DecisionEVBoveda />
            </div>
          )}

        </div>
      )}

      `;

const finalFileContent = beforeDash + newDashSection + afterDash;
fs.writeFileSync(filePath, finalFileContent, 'utf-8');
console.log("src/tabs/BalanzTab.jsx successfully refactored into modular subtabs!");
