// scripts/reorganize_todo.js
import fs from 'node:fs';

const filePath = 'src/tabs/TodoTab.jsx';
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Add state and tabs definition after const txt = t(lang, 'todo');
const stateTarget = "const txt = t(lang, 'todo');";
const stateRepl = `const txt = t(lang, 'todo');

  const [todoSub, setTodoSub] = useState('misiones');

  const TODO_SUBTABS = [
    { id: 'misiones', emoji: '⚔️', label: lang.startsWith('en') ? 'BATTLE ORDER' : 'ORDEN DE BATALLA', count: pending },
    { id: 'inbox', emoji: '📥', label: lang.startsWith('en') ? 'GTD INBOX' : 'BANDEJA GTD', count: inboxTasks.length },
    { id: 'friccion', emoji: '⏱️', label: lang.startsWith('en') ? 'FRICTION & DEEPWORK' : 'FRICCIÓN & DEEP WORK', count: null }
  ];`;

content = content.replace(stateTarget, stateRepl);

// 2. Locate the header end
const headerEndMarker = "        {pending > 0 && (\n          <span className=\"label\" style={{ background: 'var(--gold-mid)', color: 'var(--black-void)', padding: '4px 10px', borderRadius: '99px', fontSize: '0.55rem', marginTop: '-4px' }}>\n            {pending} {txt.pending || 'PENDIENTES'}\n          </span>\n        )}\n      </div>";
const hIdx = content.indexOf(headerEndMarker);
if (hIdx === -1) {
  console.error("Could not find headerEndMarker");
  process.exit(1);
}

const beforeHeader = content.substring(0, hIdx + headerEndMarker.length);
const restOfFile = content.substring(hIdx + headerEndMarker.length);

// 3. Locate the Inbox start & end
const inboxStartMarker = "{/* ── 📥 BUZÓN DE VACIADO MENTAL (GTD QUICK INBOX) ── */}";
const missionFormStartMarker = "<form onSubmit={handleAdd}";
const inbIdx = restOfFile.indexOf(inboxStartMarker);
const formIdx = restOfFile.indexOf(missionFormStartMarker);
if (inbIdx === -1 || formIdx === -1) {
  console.error("Could not find inbox or form markers");
  process.exit(1);
}

const inboxBlock = restOfFile.substring(inbIdx, formIdx).trim();

// 4. Locate missions list end & FriccionTab
const friccionMarker = "<div className=\"divider-gold\" style={{ margin: '40px auto 30px' }} />";
const friccIdx = restOfFile.indexOf(friccionMarker);
if (friccIdx === -1) {
  console.error("Could not find friccionMarker");
  process.exit(1);
}

const missionsBlock = restOfFile.substring(formIdx, friccIdx).trim();

// Friccion block until </div>\n  );\n}
const endMarker = "</div>\n  );\n}";
const endIdx = restOfFile.lastIndexOf(endMarker);
if (endIdx === -1) {
  console.error("Could not find endMarker");
  process.exit(1);
}

const newBody = `

      {/* ⚜️ SUBTAB BAR MODULAR (Estilo Alquimia) */}
      <div 
        id="todo-subtab-bar" 
        className="subtab-container" 
        style={{ 
          display: 'flex', 
          gap: '6px', 
          overflowX: 'auto', 
          paddingBottom: '8px', 
          marginBottom: '20px', 
          WebkitOverflowScrolling: 'touch' 
        }}
      >
        {TODO_SUBTABS.map(t => (
          <button 
            key={t.id} 
            id={\`todo-subtab-\${t.id}\`}
            onClick={() => setTodoSub(t.id)} 
            className={\`btn-tab \${todoSub === t.id ? 'active' : ''}\`}
            style={{ flex: '0 0 auto', minWidth: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
          >
            <span>{t.emoji}</span>
            <span>{t.label}</span>
            {t.count > 0 && (
              <span style={{
                background: todoSub === t.id ? '#000' : 'rgba(212,168,83,0.3)',
                color: todoSub === t.id ? 'var(--gold-light)' : '#fff',
                fontSize: '0.55rem',
                padding: '1px 6px',
                borderRadius: '10px',
                fontWeight: 800
              }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ─── 1. SUBTAB: ORDEN DE BATALLA (MISIONES ACTIVAS) ─── */}
      {todoSub === 'misiones' && (
        <div id="todo-view-misiones" className="animate-fadeIn">
          ${missionsBlock}
        </div>
      )}

      {/* ─── 2. SUBTAB: BANDEJA GTD (INBOX VACIADO MENTAL) ─── */}
      {todoSub === 'inbox' && (
        <div id="todo-view-inbox" className="animate-fadeIn">
          ${inboxBlock}
        </div>
      )}

      {/* ─── 3. SUBTAB: MOTOR DE FRICCIÓN & DEEP WORK ─── */}
      {todoSub === 'friccion' && (
        <div id="todo-view-friccion" className="animate-fadeIn" style={{ margin: '0 -16px' }}>
          <FriccionTab lang={lang} />
        </div>
      )}
    </div>
  );
}`;

const finalContent = beforeHeader + newBody;
fs.writeFileSync(filePath, finalContent, 'utf-8');
console.log("src/tabs/TodoTab.jsx successfully refactored into modular subtabs!");
