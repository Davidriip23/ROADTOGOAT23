// ============================================================
// ROAD TO GOAT — VOZ DEL SOBERANO
// Diccionario centralizado de mensajes del sistema
// Tono: Estoico, militar, soberano, inmersivo
// ============================================================

const VOICE_ES = {
  // ── CONFIRMACIONES DE ÉXITO ──
  success_saved: "Grabado en tu legado, Soberano.",
  success_habit_sealed: "Victoria registrada. La cadena crece. 🔗",
  success_journal_sealed: "Diario de la jornada sellado. Tu reflexión fortalece el imperio.",
  success_synced: "Tu imperio se sincronizó entre dimensiones. Datos a salvo en la bóveda.",
  success_restored: (count) => `Restauración completa. ${count} registros tácticos recuperados de la bóveda. Reiniciando el sistema.`,
  success_backup: "Sincronización en la Nube completada. Tu progreso está blindado en la caja fuerte privada.",
  success_profile_switch: "Perfil táctico actualizado. Progresos y balance sincronizados al instante.",
  success_shield_activated: "Blindaje activado. Racha protegida al 100% en la fortaleza local. Tu progreso está a salvo.",
  success_crisis_transmuted: "Crisis transmutada con éxito. Registro guardado en tu biblioteca de resiliencia.",
  success_desire_saved: "Deseo Ardiente grabado con éxito. Las llamas se avivan, Soberano. 🔥",
  success_sync_logged: (type) => `Avistamiento de ${type} registrado en tu Bitácora de Sincronías.`,
  success_reminder_saved: "Alarma soberana programada. El tiempo obedecerá tu orden. ⏰",
  success_fuel_applied: (tmb, tdee, prot) => `⚜️ Combustible GOAT calibrado.\n\nTMB: ${tmb} kcal\nGasto Diario Total: ${tdee} kcal\nProteína Militar: ${prot}g\n\nTu motor bioenergético está optimizado.`,
  success_food_saved: (editing) => editing ? "Receta modificada en el arsenal." : "Receta incorporada al recetario táctico.",
  success_cookbook_reset: "Recetario restaurado a configuración de fábrica.",
  success_key_connected: (key) => `Llave de Soberanía activada. Has ingresado como Soberano ${key}.`,
  success_google_connected: (name) => `Bienvenido Soberano, ${name}. Tu perfil está sincronizado al 100%.`,
  success_client_id: "Client ID grabado. Reiniciando para aplicar la nueva configuración...",
  success_factory_reset: "Sistema formateado a estado de fábrica. El Soberano renace de cero. Reiniciando...",
  success_contract_signed: "Contrato de Soberanía sellado. Tu voluntad ha sido forjada en el fuego. ⚜️",

  // ── ERRORES ──
  error_generic: "El sistema encontró una anomalía. El Soberano persiste — inténtalo de nuevo.",
  error_google_decode: (msg) => `Error al descifrar las credenciales de Google: ${msg}. Contacta soporte o usa la Llave de Soberanía.`,
  error_sync_upload: (msg) => `La sincronización con la bóveda falló: ${msg}. Tus datos locales están seguros.`,
  error_sync_download: (msg) => `La restauración desde la bóveda falló: ${msg}. Tu progreso local permanece intacto.`,
  error_export: (msg) => `Error al exportar tu copia de seguridad: ${msg}. Intenta de nuevo.`,
  error_import_invalid: "Archivo no reconocido. Solo acepto respaldos JSON generados por RTG. Nada más entra a esta fortaleza.",
  error_cloud_vault: "Error al consultar la caja de seguridad en la nube. Verifica tu conexión.",

  // ── VALIDACIONES ──
  validate_key_length: "La llave de soberanía requiere entre 8 y 25 caracteres alfanuméricos. Puedes usar guiones como separadores.",
  validate_client_id_empty: "El Client ID no puede estar vacío. Sin identificación no hay acceso.",
  validate_food_fields: "Completa nombre, calorías y proteínas. El combustible requiere datos precisos.",
  validate_desire_empty: "Reconoce qué emoción o distracción te drena hoy. Sin diagnóstico no hay transmutación.",

  // ── CONFIRMACIONES (window.confirm) ──
  confirm_restore_cloud: "¿Descargar los datos de la bóveda? Esto reemplazará tu progreso local actual. El Soberano debe estar seguro de esta decisión.",
  confirm_disconnect_profile: "¿Desconectar este perfil? Tu progreso local permanecerá intacto, pero volverás al perfil por defecto.",
  confirm_factory_reset_1: "🚨 ALERTA SOBERANA: Estás a punto de eliminar por completo todos los datos del sistema — rachas, hábitos, balance financiero, biblioteca, recetarios. ¿Continuar?",
  confirm_factory_reset_2: "🚨 ÚLTIMA ADVERTENCIA: Esta acción es irreversible. Sin respaldo en la nube o archivo JSON, todo se pierde. ¿El Soberano confirma la destrucción total?",
  confirm_delete_desire: "¿Disolver este Deseo Ardiente de tu núcleo? La llama se apagará.",
  confirm_delete_food: "¿Eliminar esta receta del arsenal? No se puede recuperar.",
  confirm_reset_cookbook: "¿Restaurar el recetario por defecto de RTG? Las recetas personalizadas se perderán.",

  // ── EMPTY STATES ──
  empty_journal: "El diario del Soberano aguarda tu primera reflexión. Escribe y transmuta el caos en claridad.",
  empty_missions: "Sin misiones activas. Un imperio sin objetivos es un reino dormido. Declara tu próxima conquista.",
  empty_transactions: "Sin movimientos este mes. Registra tu primer flujo de capital para despertar al Imperio.",
  empty_fixed_expenses: "Sin gastos fijos configurados. Mapeá tu terreno financiero para dominarlo.",
  empty_debts: "Sin deudas activas. Libertad absoluta — protege este territorio, Soberano.",
  empty_calendar_journal: "Sin registro de reflexión para este día. Cada jornada sin escribir es una lección perdida.",
  empty_reminders: "Sin alarmas soberanas activas. Programa tu primera orden temporal en el códice.",
  empty_sync_records: "Sin registros de sincronías. Agrega un avistamiento arriba y comienza a documentar.",
  empty_desires: "Sin Deseos Ardientes activos. Agrega uno y enciende tu núcleo electromagnético.",
  empty_books_category: "Sin libros en esta categoría. Cada página leída es un ladrillo de tu imperio intelectual.",
  empty_foods_filter: "Sin recetas con este filtro. Agrega tu primera receta táctica al arsenal.",
  empty_fuel_today: "Sin combustible registrado hoy. Alimenta tu motor para rendir al máximo.",
  empty_bitacora: "Aún no has registrado reflexiones en tu Diario de la Jornada. Escribe tus pensamientos abajo para iniciar tu bitácora estoica.",

  // ── PLACEHOLDERS ──
  ph_journal: "Reflexiona sobre tu jornada, Soberano...",
  ph_journal_general: "Plasma tu reflexión aquí...",
  ph_mission_new: "Declara tu próxima misión táctica...",
  ph_mission_notes: "Notas de ejecución, avances, obstáculos...",
  ph_transaction_amount: "0",
  ph_transaction_desc: "Ej. Cliente Premium, Arriendo...",
  ph_fixed_name: "Ej. Arriendo, Netflix, Gym...",
  ph_fixed_amount: "0",
  ph_fixed_day: "1-31",
  ph_debt_name: "Ej. Tarjeta Visa, Préstamo...",
  ph_debt_total: "0",
  ph_debt_remaining: "0",
  ph_savings_name: "Ej. Fondo de Paz Soberana",
  ph_savings_target: "0",
  ph_food_name: "Ej. Pechuga Grillé al Limón",
  ph_food_calories: "Ej. 450",
  ph_food_protein: "Ej. 35",
  ph_food_recipe: "Instrucciones de preparación, especias, secretos del chef...",
  ph_book_title: "Título de la obra *",
  ph_book_author: "Autor",
  ph_book_date: "Fecha de lectura (ej: 2024-05)",
  ph_book_teaching: (i) => `Enseñanza #${i + 1}...`,
  ph_book_search: "Buscar en tu biblioteca...",
  ph_grounding_see: "Ej. Lámpara, escritorio, taza...",
  ph_grounding_touch: "Ej. Aire frío, peso del teclado...",
  ph_grounding_hear: "Ej. Zumbido del ventilador, lluvia...",
  ph_grounding_smell: "Ej. Café, madera, tierra mojada...",
  ph_grounding_feel: "Ej. Calma, dominio de mí mismo...",
  ph_crisis_event: "Ej. Perdí un cliente importante, me lesioné...",
  ph_reframe_1: "Ej. Me obliga a optimizar mis procesos...",
  ph_reframe_2: "Ej. Libera tiempo para buscar clientes de más valor...",
  ph_reframe_3: "Ej. Evalúo fallas que no veía...",
  ph_body_scan: "Ej. Mandíbula apretada, tensión cervical...",
  ph_desire: "Ej. Crear mi agencia de $10K USD/mes...",
  ph_transmute_confession: "Escribe con total honestidad qué te frena ahora mismo...",
  ph_transmute_action: "Ej. Escribir los primeros 3 párrafos del reporte...",
  ph_sovereignty_key: "Ingresa tu Llave de Soberanía...",
  ph_reminder_title: "Ej. Entrenar pesas, Tomar agua, Leer...",
  ph_habit_custom: "Crear tu hábito de guerra...",
  ph_night_note: "Una frase que resuma tu jornada...",
  ph_contract_signature: "Escribe tu nombre completo para firmar...",

  // ── TOASTS / MOTIVACIÓN ──
  toast_streak_broken: "La cadena se rompió. El Soberano no lamenta — reconstruye. 🔗",
  toast_streak_new: "Nuevo eslabón forjado. Tu cadena de oro crece. ⛓️",
  toast_module_locked: (mod, days) => `⚜ ${mod} se desbloquea en ${days} día${days !== 1 ? 's' : ''}. Enfócate en tu fundación, Soberano.`,
  toast_module_unlocked: (mod) => `⚜ ¡${mod} DESBLOQUEADO! Un nuevo territorio se abre ante ti.`,
  toast_first_victory: "¡PRIMERA VICTORIA SELLADA! 🔥 El Soberano ha dado su primer paso.",
  toast_night_checkin: "🌙 ¿Cómo fue tu jornada, Soberano?",

  // ── CONTRATO DE SOBERANÍA ──
  contract_template: (name, temptation, time, date) =>
    `Yo, ${name}, en pleno uso de mi voluntad soberana, declaro que la tentación de "${temptation}" no tiene poder sobre mí en este instante. Mi decisión es irrevocable y mi disciplina es más fuerte que cualquier impulso. Firmado a las ${time} del ${date}.`,
  contract_history_title: "Contratos de Soberanía",
  contract_badge: (count) => `${count} ${count === 1 ? 'vez has' : 'veces has'} resistido`,
  contract_milestone: (count) => `Tu voluntad se ha forjado ${count} veces en el fuego. Eres inquebrantable.`,
};

const VOICE_EN = {
  // ── CONFIRMACIONES DE ÉXITO ──
  success_saved: "Recorded in your legacy, Sovereign.",
  success_habit_sealed: "Victory registered. The chain grows. 🔗",
  success_journal_sealed: "Daily journal sealed. Your reflection strengthens the empire.",
  success_synced: "Your empire synced across dimensions. Data safe in the vault.",
  success_restored: (count) => `Restoration complete. ${count} tactical records recovered from the vault. Restarting system.`,
  success_backup: "Cloud synchronization completed. Your progress is secured in your private vault.",
  success_profile_switch: "Tactical profile updated. Progress and balance synced instantly.",
  success_shield_activated: "Shield activated. Streak protected 100% in local fortress. Your progress is safe.",
  success_crisis_transmuted: "Crisis successfully transmuted. Record saved in your resilience library.",
  success_desire_saved: "Burning Desire recorded successfully. The flames are stoked, Sovereign. 🔥",
  success_sync_logged: (type) => `Sighting of ${type} registered in your Synchronicity Log.`,
  success_reminder_saved: "Sovereign alarm scheduled. Time will obey your command. ⏰",
  success_fuel_applied: (tmb, tdee, prot) => `⚜️ GOAT Fuel calibrated.\n\nBMR: ${tmb} kcal\nTotal Daily Expenditure: ${tdee} kcal\nMilitary Protein: ${prot}g\n\nYour bioenergetic engine is optimized.`,
  success_food_saved: (editing) => editing ? "Recipe modified in the arsenal." : "Recipe incorporated into the tactical cookbook.",
  success_cookbook_reset: "Cookbook restored to factory default settings.",
  success_key_connected: (key) => `Sovereignty Key activated. You have logged in as Sovereign ${key}.`,
  success_google_connected: (name) => `Welcome Sovereign, ${name}. Your profile is 100% synchronized.`,
  success_client_id: "Client ID saved. Restarting to apply new configuration...",
  success_factory_reset: "System formatted to factory state. The Sovereign is reborn from zero. Restarting...",
  success_contract_signed: "Contract of Sovereignty sealed. Your will has been forged in fire. ⚜️",

  // ── ERRORES ──
  error_generic: "The system encountered an anomaly. The Sovereign persists — try again.",
  error_google_decode: (msg) => `Error decoding Google credentials: ${msg}. Contact support or use the Sovereignty Key.`,
  error_sync_upload: (msg) => `Sync with vault failed: ${msg}. Your local data is safe.`,
  error_sync_download: (msg) => `Restoration from vault failed: ${msg}. Your local progress remains intact.`,
  error_export: (msg) => `Error exporting your backup: ${msg}. Try again.`,
  error_import_invalid: "Unrecognized file. I only accept JSON backups generated by RTG. Nothing else enters this fortress.",
  error_cloud_vault: "Error querying the cloud vault. Check your connection.",

  // ── VALIDACIONES ──
  validate_key_length: "The sovereignty key requires between 8 and 25 alphanumeric characters. You can use hyphens as separators.",
  validate_client_id_empty: "The Client ID cannot be empty. No access without identification.",
  validate_food_fields: "Complete name, calories, and protein. Fuel requires precise data.",
  validate_desire_empty: "Identify what emotion or distraction drains you today. No transmuting without a diagnosis.",

  // ── CONFIRMACIONES (window.confirm) ──
  confirm_restore_cloud: "Download data from the vault? This will overwrite your current local progress. The Sovereign must be sure of this decision.",
  confirm_disconnect_profile: "Disconnect this profile? Your local progress will remain intact, but you will return to the default profile.",
  confirm_factory_reset_1: "🚨 SOVEREIGN ALERT: You are about to delete all system data permanently — streaks, habits, financial balance, library, cookbooks. Continue?",
  confirm_factory_reset_2: "🚨 FINAL WARNING: This action is irreversible. Without a cloud backup or JSON file, all is lost. Does the Sovereign confirm total destruction?",
  confirm_delete_desire: "Dissolve this Burning Desire from your core? The flame will be extinguished.",
  confirm_delete_food: "Remove this recipe from the arsenal? It cannot be recovered.",
  confirm_reset_cookbook: "Restore the default RTG cookbook? Custom recipes will be lost.",

  // ── EMPTY STATES ──
  empty_journal: "The Sovereign's journal awaits your first reflection. Write and transmute chaos into clarity.",
  empty_missions: "No active missions. An empire without objectives is a sleeping kingdom. Declare your next conquest.",
  empty_transactions: "No movements this month. Register your first capital flow to awaken the Empire.",
  empty_fixed_expenses: "No fixed expenses configured. Map your financial terrain to dominate it.",
  empty_debts: "No active debts. Absolute freedom — protect this territory, Sovereign.",
  empty_calendar_journal: "No reflection registered for this day. Every day without writing is a lost lesson.",
  empty_reminders: "No active sovereign alarms. Program your first temporal command in the codex.",
  empty_sync_records: "No synchronicity records. Add a sighting above and start documenting.",
  empty_desires: "No active Burning Desires. Add one and ignite your electromagnetic core.",
  empty_books_category: "No books in this category. Every page read is a brick in your intellectual empire.",
  empty_foods_filter: "No recipes with this filter. Add your first tactical recipe to the arsenal.",
  empty_fuel_today: "No fuel registered today. Feed your engine to perform at your best.",
  empty_bitacora: "You haven't recorded reflections in your Daily Journal yet. Write your thoughts below to start your stoic log.",

  // ── PLACEHOLDERS ──
  ph_journal: "Reflect on your day, Sovereign...",
  ph_journal_general: "Write your reflection here...",
  ph_mission_new: "Declare your next tactical mission...",
  ph_mission_notes: "Execution notes, progress, obstacles...",
  ph_transaction_amount: "0",
  ph_transaction_desc: "E.g., Premium Client, Rent...",
  ph_fixed_name: "E.g., Rent, Netflix, Gym...",
  ph_fixed_amount: "0",
  ph_fixed_day: "1-31",
  ph_debt_name: "E.g., Visa Card, Loan...",
  ph_debt_total: "0",
  ph_debt_remaining: "0",
  ph_savings_name: "E.g., Sovereign Peace Fund",
  ph_savings_target: "0",
  ph_food_name: "E.g., Grilled Lemon Chicken Breast",
  ph_food_calories: "E.g., 450",
  ph_food_protein: "E.g., 35",
  ph_food_recipe: "Preparation instructions, spices, chef's secrets...",
  ph_book_title: "Work Title *",
  ph_book_author: "Author",
  ph_book_date: "Reading date (e.g.: 2024-05)",
  ph_book_teaching: (i) => `Teaching #${i + 1}...`,
  ph_book_search: "Search in your library...",
  ph_grounding_see: "E.g., Lamp, desk, cup...",
  ph_grounding_touch: "E.g., Cold air, keyboard weight...",
  ph_grounding_hear: "E.g., Fan hum, rain...",
  ph_grounding_smell: "E.g., Coffee, wood, wet soil...",
  ph_grounding_feel: "E.g., Calm, self-mastery...",
  ph_crisis_event: "E.g., I lost an important client, I got injured...",
  ph_reframe_1: "E.g., It forces me to optimize my processes...",
  ph_reframe_2: "E.g., It frees up time to find higher-value clients...",
  ph_reframe_3: "E.g., I evaluate flaws I couldn't see before...",
  ph_body_scan: "E.g., Clenched jaw, neck tension...",
  ph_desire: "E.g., Build my $10K USD/mo agency...",
  ph_transmute_confession: "Write with total honesty what is holding you back right now...",
  ph_transmute_action: "E.g., Write the first 3 paragraphs of the report...",
  ph_sovereignty_key: "Enter your Sovereignty Key...",
  ph_reminder_title: "E.g., Weight training, Drink water, Read...",
  ph_habit_custom: "Create your war habit...",
  ph_night_note: "A sentence to summarize your day...",
  ph_contract_signature: "Write your full name to sign...",

  // ── TOASTS / MOTIVACIÓN ──
  toast_streak_broken: "The chain broke. The Sovereign does not regret — rebuilds. 🔗",
  toast_streak_new: "New link forged. Your gold chain grows. ⛓️",
  toast_module_locked: (mod, days) => `⚜ ${mod} unlocks in ${days} day${days !== 1 ? 's' : ''}. Focus on your foundation, Sovereign.`,
  toast_module_unlocked: (mod) => `⚜ ${mod} UNLOCKED! A new territory opens before you.`,
  toast_first_victory: "FIRST VICTORY SEALED! 🔥 The Sovereign has taken the first step.",
  toast_night_checkin: "🌙 How was your day, Sovereign?",

  // ── CONTRATO DE SOBERANÍA ──
  contract_template: (name, temptation, time, date) =>
    `I, ${name}, in full use of my sovereign will, declare that the temptation of "${temptation}" has no power over me at this moment. My decision is irrevocable and my discipline is stronger than any impulse. Signed at ${time} on ${date}.`,
  contract_history_title: "Contracts of Sovereignty",
  contract_badge: (count) => `${count} ${count === 1 ? 'time' : 'times'} you have resisted`,
  contract_milestone: (count) => `Your will has been forged in fire ${count} times. You are unyielding.`,
};

const CONTEXTUAL_QUOTES_ES = {
  conquest: [
    { latin: "Veni, Vidi, Vici", translation: "Vine, vi, vencí. Tu racha demuestra que la autoconquista es la victoria más grande." },
    { latin: "Non Ducor, Duco", translation: "No soy dirigido, yo dirijo. Tu consistencia habla más fuerte que cualquier discurso." },
    { latin: "Per Aspera Ad Astra", translation: "A través de las dificultades, hacia las estrellas. Tu cadena de oro brilla porque la forjaste." },
    { latin: "Victor Ludorum", translation: "Campeón de los juegos. Tu disciplina te separa del 99% que solo sueña." },
    { latin: "Invictus Maneo", translation: "Permanezco invicto. Cada día que mantienes la racha, el Soberano se fortalece." },
    { latin: "Fortis Fortuna Adiuvat", translation: "La fortuna ayuda a los valientes. El universo premia la audacia de tu constancia." },
    { latin: "Gloria In Excelsis", translation: "Gloria en las alturas. Tu disciplina te eleva donde los demás no se atreven a escalar." },
  ],
  resurrection: [
    { latin: "Dum Spiro, Spero", translation: "Mientras respire, tengo esperanza. La caída no es el final — es el preludio del renacimiento." },
    { latin: "Ex Nihilo Omnia", translation: "De la nada, todo. Los imperios más grandes se construyeron sobre cenizas." },
    { latin: "Resurgam", translation: "Resurgiré. El Soberano no se mide por las caídas sino por las veces que se levanta." },
    { latin: "Nunc Aut Numquam", translation: "Ahora o nunca. La cadena se rompió, pero hoy forjas el primer eslabón de una nueva." },
    { latin: "Amor Fati", translation: "Amor al destino. Abraza la caída como combustible. El dolor de hoy será la fuerza de mañana." },
    { latin: "Vulneratus Non Victus", translation: "Herido, pero no vencido. Un tropiezo no es una derrota — es una lección." },
    { latin: "Phoenix Renascitur", translation: "El fénix renace. Tu cadena anterior prueba que puedes — ahora hazla más fuerte." },
  ],
  foundation: [
    { latin: "Initium Sapientiae", translation: "El inicio de la sabiduría. Has dado el paso más difícil: comenzar." },
    { latin: "Primus Inter Pares", translation: "Primero entre iguales. Estás aquí porque te niegas a ser promedio." },
    { latin: "Ab Ovo", translation: "Desde el huevo. Todo gran imperio comenzó con una primera piedra. Hoy colocas la tuya." },
    { latin: "Sapere Aude", translation: "Atrévete a saber. La soberanía intelectual es la base de todo lo que construirás." },
    { latin: "Carpe Diem", translation: "Aprovecha el día. Conquista el presente — la acción inmediata es tu único activo real." },
    { latin: "Fundamenta Aeterna", translation: "Fundamentos eternos. Los primeros días definen los próximos años. No subestimes este momento." },
  ],
  mastery: [
    { latin: "Scientia Potentia Est", translation: "El conocimiento es poder. Has alcanzado el nivel donde la ejecución es instinto." },
    { latin: "Magister Vitae", translation: "Maestro de la vida. Tu dominio sobre ti mismo es tu mayor conquista." },
    { latin: "Auctoritas Non Veritas", translation: "La autoridad, no la verdad, hace la ley. Tu disciplina dicta las reglas de tu imperio." },
    { latin: "Sic Itur Ad Astra", translation: "Así se llega a las estrellas. El camino del GOAT es ascenso sin fin." },
    { latin: "Imperator Sui", translation: "Emperador de sí mismo. El dominio total sobre uno mismo es el origen de todo imperio." },
    { latin: "Omnia Vincit Labor", translation: "El trabajo lo vence todo. Tu perseverancia ha desgastado la roca más dura." },
  ],
  default: [
    { latin: "Semper Fidelis", translation: "Siempre fiel. Leal a tu visión y a tus principios sin importar la tormenta." },
    { latin: "Memento Mori", translation: "Recuerda que vas a morir. No malgastes tu tiempo en trivialidades." },
    { latin: "Acta Non Verba", translation: "Acciones, no palabras. El valor real se mide en la ejecución." },
    { latin: "Gnosce Te Ipsum", translation: "Conócete a ti mismo. El dominio sobre uno mismo es el origen de todo imperio." },
    { latin: "In Labore Virtus", translation: "En el trabajo está la virtud. La excelencia no es un acto aislado, sino un hábito." },
    { latin: "Perfer Et Obdura", translation: "Soporta y mantente firme. El dolor de hoy es la fuerza templada de tu mañana." },
    { latin: "Nihil Difficile Amanti", translation: "Nada es difícil para quien ama su propósito." },
    { latin: "Perseverantia Vincit", translation: "La perseverancia lo vence todo. La constancia inquebrantable desgasta la roca más dura." },
    { latin: "Usus Magister Est Optimus", translation: "La práctica es el mejor maestro. La teoría sin ejecución es alucinación." },
    { latin: "Si Vis Pacem, Para Bellum", translation: "Si quieres paz, prepárate para la guerra. La disciplina diaria es tu escudo." },
  ]
};

const CONTEXTUAL_QUOTES_EN = {
  conquest: [
    { latin: "Veni, Vidi, Vici", translation: "I came, I saw, I conquered. Your streak proves that self-conquest is the greatest victory." },
    { latin: "Non Ducor, Duco", translation: "I am not led, I lead. Your consistency speaks louder than any speech." },
    { latin: "Per Aspera Ad Astra", translation: "Through hardships to the stars. Your golden chain shines because you forged it." },
    { latin: "Victor Ludorum", translation: "Champion of the games. Your discipline separates you from the 99% who only dream." },
    { latin: "Invictus Maneo", translation: "I remain unconquered. Every day you maintain the streak, the Sovereign grows stronger." },
    { latin: "Fortis Fortuna Adiuvat", translation: "Fortune favors the brave. The universe rewards the audacity of your constancy." },
    { latin: "Gloria In Excelsis", translation: "Glory in the highest. Your discipline raises you where others dare not climb." },
  ],
  resurrection: [
    { latin: "Dum Spiro, Spero", translation: "While I breathe, I hope. The fall is not the end — it is the prelude to rebirth." },
    { latin: "Ex Nihilo Omnia", translation: "Out of nothing, everything. The greatest empires were built on ashes." },
    { latin: "Resurgam", translation: "I shall rise again. The Sovereign is not measured by falls but by the times they get up." },
    { latin: "Nunc Aut Numquam", translation: "Now or never. The chain broke, but today you forge the first link of a new one." },
    { latin: "Amor Fati", translation: "Love of fate. Embrace the fall as fuel. Today's pain will be tomorrow's strength." },
    { latin: "Vulneratus Non Victus", translation: "Wounded, but not defeated. A slip is not a defeat — it is a lesson." },
    { latin: "Phoenix Renascitur", translation: "The phoenix rises again. Your previous streak proves you can — now make it stronger." },
  ],
  foundation: [
    { latin: "Initium Sapientiae", translation: "The beginning of wisdom. You have taken the hardest step: starting." },
    { latin: "Primus Inter Pares", translation: "First among equals. You are here because you refuse to be average." },
    { latin: "Ab Ovo", translation: "From the egg. Every great empire started with a first stone. Today you lay yours." },
    { latin: "Sapere Aude", translation: "Dare to know. Intellectual sovereignty is the foundation of all you will build." },
    { latin: "Carpe Diem", translation: "Seize the day. Conquer the present — immediate action is your only real asset." },
    { latin: "Fundamenta Aeterna", translation: "Eternal foundations. The first days define the next years. Do not underestimate this moment." },
  ],
  mastery: [
    { latin: "Scientia Potentia Est", translation: "Knowledge is power. You have reached the level where execution is instinct." },
    { latin: "Magister Vitae", translation: "Teacher of life. Your mastery over yourself is your greatest conquest." },
    { latin: "Auctoritas Non Veritas", translation: "Authority, not truth, makes the law. Your discipline dictates the rules of your empire." },
    { latin: "Sic Itur Ad Astra", translation: "Thus one journeys to the stars. The path of the GOAT is ascent without end." },
    { latin: "Imperator Sui", translation: "Emperor of oneself. Total self-mastery is the origin of all empire." },
    { latin: "Omnia Vincit Labor", translation: "Labor conquers all. Your perseverance has worn down the hardest rock." },
  ],
  default: [
    { latin: "Semper Fidelis", translation: "Always faithful. Loyal to your vision and principles regardless of the storm." },
    { latin: "Memento Mori", translation: "Remember that you must die. Do not waste your time on trivialities." },
    { latin: "Acta Non Verba", translation: "Actions, not words. Real value is measured in execution." },
    { latin: "Gnosce Te Ipsum", translation: "Know thyself. Total self-mastery is the origin of all empire." },
    { latin: "In Labore Virtus", translation: "In labor is virtue. Excellence is not an isolated act, but a habit." },
    { latin: "Perfer Et Obdura", translation: "Endure and be firm. Today's pain is the tempered strength of your tomorrow." },
    { latin: "Nihil Difficile Amanti", translation: "Nothing is difficult for one who loves their purpose." },
    { latin: "Perseverantia Vincit", translation: "Perseverance conquers all. Unwavering constancy wears down the hardest rock." },
    { latin: "Usus Magister Est Optimus", translation: "Practice is the best teacher. Theory without execution is hallucination." },
    { latin: "Si Vis Pacem, Para Bellum", translation: "If you want peace, prepare for war. Daily discipline is your shield." },
  ]
};

const getLang = () => (typeof localStorage !== 'undefined' ? localStorage.getItem('rtg_lang') || 'es' : 'es');

export const VOICE = new Proxy({}, {
  get(target, prop) {
    const lang = getLang();
    const dict = lang.startsWith('en') ? VOICE_EN : VOICE_ES;
    return dict[prop] !== undefined ? dict[prop] : VOICE_ES[prop];
  }
});

export const CONTEXTUAL_QUOTES = new Proxy({}, {
  get(target, prop) {
    const lang = getLang();
    const dict = lang.startsWith('en') ? CONTEXTUAL_QUOTES_EN : CONTEXTUAL_QUOTES_ES;
    return dict[prop] !== undefined ? dict[prop] : CONTEXTUAL_QUOTES_ES[prop];
  }
});
