import React, { useState, useRef, useEffect, Suspense, lazy } from 'react';
import { createPortal } from 'react-dom';
import { VOICE } from '../data/voice.js';
import { Wind, Target, Flame, CheckCircle2, ChevronRight, RotateCcw, Play, Pause, Square, Zap, Moon, Shield, Mountain, Droplets, ArrowRight, Info, Hand, Lock, Unlock, Timer, Sparkles, BookOpen, Coffee, ChevronDown, ChevronUp, Eye, EyeOff, AlertOctagon, RefreshCw, X, Heart, Trash2, Brain, Compass, ScrollText, Utensils, Users } from 'lucide-react';
import { mudras, mudraPresets, mudraTips } from '../data/mudras.js';
import { useLocalStorage, readHistory, calcStreak, getTodayKey, getScopedKey } from '../hooks/useLocalStorage.js';
import { motion } from 'framer-motion';
import { t } from '../data/translations.js';
import { useRTGStore } from '../store/useRTGStore.js';
import HealthManifest from '../components/HealthManifest.jsx';
import { startAcousticShield, stopAcousticShield, playBreathPhaseCue } from '../utils/binauralAudio.js';

const BibliotecaTab = lazy(() => import('./BibliotecaTab.jsx'));
const NutricionView = lazy(() => import('./NutricionView.jsx'));
const SubconscienteView = lazy(() => import('../components/SubconscienteView.jsx'));
const MentalidadView = lazy(() => import('../components/MentalidadView.jsx'));
const PropositoView = lazy(() => import('../components/PropositoView.jsx'));
const CirculoImperioView = lazy(() => import('../components/CirculoImperioView.jsx'));
const CodexTab = lazy(() => import('./CodexTab.jsx'));
const NeidanSession = lazy(() => import('../components/NeidanSession.jsx'));
const KujiInAnchor = lazy(() => import('../components/KujiInAnchor.jsx'));


// ─── MOTORES DE ALIENTO (PERFORMANCE PROFILES) ─────────────────────────────────
const MOTORES_TECNICAS_ES = [
  {
    id: 'fuego_01',
    name: 'Fuelle a Presión',
    emoji: '🔥',
    rama: 'Rama del Fuego',
    estado: 'MODO BESTIA',
    color: '#F97316',
    glowColor: 'rgba(249,115,22,0.35)',
    purpose: 'Hiperoxigenación & Adrenalina',
    subtitle: 'Tu cuerpo entra en modo máximo rendimiento.',
    description: 'Dispara adrenalina, hiperoxigena el cerebro y alcaliniza la sangre. Activa el sistema nervioso simpático.',
    useCase: 'Letargo, mente apagada, pre-acción física explosiva',
    specialType: 'fuelle',
    duracion: '1 min',
    steps: [
      'Siéntate derecho o párate firme.',
      'Pon tus manos en el abdomen.',
      'Inhala explosivo por la nariz (el abdomen se infla hacia afuera).',
      'Exhala explosivo por la nariz (el abdomen se contrae agresivamente).',
      'Repite 30 veces sin parar a un ritmo muy dinámico.'
    ]
  },
  {
    id: 'fuego_02',
    name: 'Llama Interna',
    emoji: '🔥',
    rama: 'Rama del Fuego',
    estado: 'DESPERTAR RÁPIDO',
    color: '#EF4444',
    glowColor: 'rgba(239,68,68,0.35)',
    purpose: 'Transmutación & Fuego Interno',
    subtitle: 'Como encender un motor de alto rendimiento.',
    description: 'Activa el sistema nervioso central y prepara para esfuerzo máximo. Consiste en 30 respiraciones rápidas y profundas seguidas de una retención al vacío prolongada.',
    useCase: 'Despertar rápido, explosividad muscular, sprint mental',
    specialType: 'kundalini',
    duracion: '2-3 min',
    steps: [
      'Haz 30 respiraciones profundas e hiperventilantes por la nariz.',
      'En la respiración 30: exhala TODO el aire residual.',
      'Mantén apnea al vacío (sin aire) el tiempo que puedas de forma calmada.',
      'Al sentir necesidad de respirar: inhala al 100%, retén lleno por 15 segundos y contrae tu suelo pélvico hacia arriba.',
      'Exhala lento por la boca y siente la claridad absoluta.'
    ]
  },
  {
    id: 'hierro_01',
    name: 'La Caja',
    emoji: '⚙️',
    rama: 'Rama del Hierro',
    estado: 'FOCO LÁSER',
    color: '#94A3B8',
    glowColor: 'rgba(148,163,184,0.35)',
    purpose: 'Sincronización & Equilibrio',
    subtitle: 'Mente fría, decisión precisa.',
    description: 'Sincroniza tu ritmo cardíaco y equilibra el sistema nervioso. Ideal para disipar el estrés y enfocar el pensamiento analítico.',
    useCase: 'Disperso, abrumado, antes de programar o estudiar profundo',
    timing: { inhale: 4, hold: 4, exhale: 4, holdEmpty: 4 },
    duracion: '2 min',
    steps: [
      'Inhala por la nariz contando hasta 4.',
      'Retén el aire con pulmones llenos por 4 segundos.',
      'Exhala de forma constante y suave por la nariz por 4 segundos.',
      'Mantén los pulmones vacíos sin aire por 4 segundos.',
      'Repite de 5 a 10 ciclos completos.'
    ]
  },
  {
    id: 'viento_01',
    name: 'Ráfaga Doble',
    emoji: '🌪️',
    rama: 'Rama del Viento',
    estado: 'BOTÓN DE PÁNICO',
    color: '#38BDF8',
    glowColor: 'rgba(56,189,248,0.35)',
    purpose: 'Alivio Instantáneo del Estrés',
    subtitle: 'Frena el estrés en 30 segundos o menos.',
    description: 'Purga CO2 residual de los pulmones y activa el nervio vago inmediatamente. El mecanismo biológico más veloz para frenar la ansiedad.',
    useCase: 'Estresado al límite, frustración extrema, ansiedad',
    specialType: 'sigh',
    duracion: '30 seg',
    steps: [
      'Inhala rápido y profundo por la nariz al 70%.',
      'Sin exhalar: da un segundo inhalo rápido por la nariz al 100%.',
      'Exhala lentamente y con los labios fruncidos por la boca.',
      'Siente cómo tus hombros y ritmo cardíaco bajan inmediatamente.',
      'Repite de 3 a 5 veces.'
    ]
  },
  {
    id: 'roca_01',
    name: 'Presión Inversa',
    emoji: '🪨',
    rama: 'Rama de la Roca',
    estado: 'ARMADURA CINÉTICA',
    color: '#A78BFA',
    glowColor: 'rgba(167,139,250,0.35)',
    purpose: 'Estabilización & Fuerza Pelviana',
    subtitle: 'Genera una coraza de fuerza antes del esfuerzo.',
    description: 'Aumenta la presión intraabdominal y estabiliza la columna. Genera una armadura interna de fuerza física antes de levantar peso.',
    useCase: 'Pre-esfuerzo de fuerza máxima, calistenia pesada',
    specialType: 'isometric',
    duracion: '10 seg',
    steps: [
      'Párate firme con los pies separados a la altura de los hombros.',
      'Inhala profundo por la nariz.',
      'Contrae el abdomen hacia ADENTRO y hacia ABAJO.',
      'Bloquea el aire (apnea lleno) apretando toda la musculatura del core.',
      'Mantén la tensión por 10 segundos y luego suelta explosivamente.'
    ]
  },
  {
    id: 'noche_01',
    name: 'Descenso Lento',
    emoji: '🌙',
    rama: 'Rama del Noche',
    estado: 'HIBERNACIÓN',
    color: '#818CF8',
    glowColor: 'rgba(129,140,248,0.35)',
    purpose: 'Activación Parasimpática Profunda',
    subtitle: 'Preparación para el sueño profundo y recuperación.',
    description: 'Activa el sistema parasimpático y prepara el cuerpo para una noche de descanso reparador total.',
    useCase: 'Cansado pero la mente no para, insomnio, post-jornada',
    timing: { inhale: 4, hold: 7, exhale: 8, holdEmpty: 0 },
    duracion: '3 min',
    steps: [
      'Acuéstate en tu cama o siéntate de forma cómoda en silencio.',
      'Inhala por la nariz de manera silenciosa contando 4 segundos.',
      'Retén el aire suspendido por 7 segundos.',
      'Exhala lento por la boca haciendo el sonido "shhh" durante 8 segundos.',
      'Repite un mínimo de 4 ciclos.'
    ]
  },
  {
    id: 'prana_surya',
    name: 'Surya Bhedana',
    emoji: '☀️',
    rama: 'Rama Pránica Solar',
    estado: 'FUEGO TÉRMICO',
    color: '#F59E0B',
    glowColor: 'rgba(245,158,11,0.35)',
    purpose: 'Calor Vital & Dominancia Hemisférica',
    subtitle: 'Inhala fosa derecha, retén lleno, exhala fosa izquierda.',
    description: 'Estimula Pingala Nadi, activa el calor metabólico corporal y enciende la claridad analítica ejecutiva.',
    useCase: 'Despertar frío, letargo, falta de fuego antes de competir o decidir',
    timing: { inhale: 4, hold: 8, exhale: 8, holdEmpty: 0 },
    duracion: '3 min',
    steps: [
      'Siéntate con la columna erguida.',
      'Tapa la fosa nasal izquierda con el anular.',
      'Inhala profundamente solo por la fosa derecha en 4 seg.',
      'Retén el aire con pulmones llenos aplicando suave Jalandhara Bandha (mentón abajo) 8 seg.',
      'Destapa la fosa izquierda y exhala lento en 8 seg con la derecha tapada.',
      'Repite de 5 a 10 ciclos.'
    ]
  },
  {
    id: 'prana_ujjayi',
    name: 'Ujjayi (Aliento Oceánico)',
    emoji: '🌊',
    rama: 'Rama del Oleaje',
    estado: 'SERENIDAD EN FLUJO',
    color: '#06B6D4',
    glowColor: 'rgba(6,182,212,0.35)',
    purpose: 'Tono Vagal Continuo & Quietud Mental',
    subtitle: 'Fricción suave en la glotis que suena como el oleaje marino.',
    description: 'Genera micro-resistencia laríngea que oxigena profundamente los alvéolos y envía señales directas de calma al tallo cerebral.',
    useCase: 'Ansiedad en el pecho, mente acelerada, pre-meditación',
    timing: { inhale: 4, hold: 0, exhale: 4, holdEmpty: 0 },
    duracion: '3-5 min',
    steps: [
      'Respira exclusivamente por la nariz con la boca cerrada.',
      'Constriñe suavemente la glotis (la parte trasera de la garganta, como empañando un espejo).',
      'Inhala continuo en 4 seg escuchando el susurro del oleaje.',
      'Exhala continuo en 4 seg manteniendo la vibración suave en la garganta.',
      'Permite que la mente se disuelva en el sonido continuo.'
    ]
  },
  {
    id: 'prana_sitali',
    name: 'Sitali / Sitkari',
    emoji: '❄️',
    rama: 'Rama Glacial',
    estado: 'ENFRIAMIENTO VAGAL',
    color: '#67E8F9',
    glowColor: 'rgba(103,232,249,0.35)',
    purpose: 'Termorregulación & Purgado de Furia',
    subtitle: 'Inhala aire frío por la boca, exhala tibio por la nariz.',
    description: 'Baja la temperatura central, reduce la presión arterial y neutraliza la reactividad emocional y la ira.',
    useCase: 'Golpes de calor, ira contenida, inflamación mental o agotamiento',
    timing: { inhale: 4, hold: 4, exhale: 8, holdEmpty: 0 },
    duracion: '2 min',
    steps: [
      'Enrolla la lengua en forma de tubo (Sitali) o junta los dientes sonriendo suavemente (Sitkari).',
      'Inhala despacio por la boca sintiendo el aire helado entrar en tu lengua en 4 seg.',
      'Cierra la boca y retén el aire con serenidad durante 4 seg.',
      'Exhala lentamente todo el aire tibio por la nariz en 8 seg.',
      'Siente el descenso térmico en tu cerebro.'
    ]
  },
  {
    id: 'prana_bhramari',
    name: 'Bhramari (Aliento de Abeja)',
    emoji: '🐝',
    rama: 'Rama Sonora',
    estado: 'SILENCIO NEURAL',
    color: '#FBBF24',
    glowColor: 'rgba(251,191,36,0.35)',
    purpose: 'Óxido Nítrico & Desconexión Inmediata',
    subtitle: 'Zumbido prolongado que multiplica el óxido nítrico por 15x.',
    description: 'La vibración acústica estimula las cavidades paranasales, produce óxido nítrico masivo y aquieta la corteza prefrontal al instante.',
    useCase: 'Rumia mental obsesiva, insomnio, sobrecarga sensorial',
    timing: { inhale: 4, hold: 0, exhale: 8, holdEmpty: 0 },
    duracion: '2-3 min',
    steps: [
      'Tapa suavemente los oídos con los pulgares (Shanmukhi Mudra).',
      'Inhala profundo y en silencio por la nariz en 4 seg.',
      'Al exhalar con los labios sellados, emite un zumbido constante y suave ("Mmmmm") durante 8 seg.',
      'Siente cómo la vibración resuena en el centro del cráneo.',
      'Repite 6 ciclos.'
    ]
  },
  {
    id: 'prana_dirga',
    name: 'Respiración de 3 Partes (Dirga)',
    emoji: '🧘',
    rama: 'Rama de la Fundación',
    estado: 'BASE SOMÁTICA',
    color: '#A855F7',
    glowColor: 'rgba(168,85,247,0.35)',
    purpose: 'Capacidad Pulmonar Total & Conexión Somática',
    subtitle: 'Llenado secuencial: abdomen, costillas y pecho alto.',
    description: 'La base física insustituible de todo el pranayama. Entrena al sistema a expandir el diafragma antes de activar el pecho.',
    useCase: 'Respiradores torácicos superficiales, inicio de sesión, ansiedad crónica',
    timing: { inhale: 6, hold: 2, exhale: 6, holdEmpty: 0 },
    duracion: '3 min',
    steps: [
      'Pon una mano en el abdomen y otra en el pecho.',
      'Inhala primero inflando el abdomen (fase 1 - baja).',
      'Sigue inhalando expandiendo las costillas hacia los lados (fase 2 - media).',
      'Termina llenando la parte superior del pecho (fase 3 - clavicular) en un total de 6 seg.',
      'Retén 2 seg en plenitud.',
      'Exhala soltando todo en orden inverso en 6 seg.'
    ]
  },
  {
    id: 'medula_01',
    name: 'Respiración Ósea (Gu Sui Xi)',
    emoji: '🦴',
    rama: 'Rama del Jing (Médula)',
    estado: 'DENSIDAD BIOELÉCTRICA',
    color: '#F3D9A4',
    glowColor: 'rgba(243,217,164,0.35)',
    purpose: 'Cultivo de Médula, Esencia Vital (Jing) & Longevidad',
    subtitle: 'El Qi sigue al Yi: absorbe energía vital hasta el interior de tus huesos.',
    fundamento: 'Principio Taoísta (Mantak Chia): "El Qi sigue al Yi" — la sangre, el flujo bioeléctrico y la energía vital se concentran donde enfocas la intención. Los riñones gobiernan los huesos y nutren la médula (Jing).',
    description: 'Técnica taoísta (Bone Marrow Nei Kung de Mantak Chia) que utiliza la intención mental (Yi) y la respiración somática para dirigir el flujo bioeléctrico hacia el sistema esquelético, fortaleciendo la médula ósea, los riñones y la energía vital profunda.',
    useCase: 'Fatiga adrenal, desgaste profundo, recuperación estructural, meditación somática',
    timing: { inhale: 5, hold: 3, exhale: 6, holdEmpty: 2 },
    duracion: '5-10 min',
    steps: [
      'Paso 1 — Postura & Despeje: Acuéstate o siéntate con la columna y cuello alineados, ropa suelta, descalzo y palmas descansando hacia arriba.',
      'Paso 2 — Conexión Respiratoria: Inhala lento por la nariz llenando pulmones y abdomen, y exhala por la boca con un suspiro profundo 3 veces.',
      'Paso 3 — Escaneo a Tierra: Recorre tu cuerpo y, en cada exhalación, disuelve cualquier tensión residual hacia el suelo.',
      'Paso 4 — Recorrido Óseo Secuencial: Respira sintiendo el calor entrar al hueso desde la punta hasta la base: Manos (índice izquierdo → cada dedo → mano derecha) → Pies, Piernas, Caderas y Pelvis → Columna (coxis a coronilla vértebra por vértebra) → Cráneo, Mandíbula y Costillas.',
      'Paso 5 — El Qi sigue al Yi (Esponja Medular): Visualiza todo tu esqueleto absorbiendo energía limpia como una esponja luminosa al inhalar y nutriendo la médula hacia músculos y piel al exhalar.',
      'Paso 6 — Transición Suave: Profundiza la respiración, mueve lentamente los dedos de manos y pies, y incorpórate despacio conservando la vitalidad.'
    ]
  }
];

const MOTORES_TECNICAS_EN = [
  {
    id: 'fuego_01',
    name: 'Pressure Bellows',
    emoji: '🔥',
    rama: 'Fire Branch',
    estado: 'BEAST MODE',
    color: '#F97316',
    glowColor: 'rgba(249,115,22,0.35)',
    purpose: 'Hyperoxygenation & Adrenaline',
    subtitle: 'Your body enters maximum performance mode.',
    description: 'Fires adrenaline, hyperoxygenates the brain and alkalizes the blood. Activates the sympathetic nervous system.',
    useCase: 'Lethargy, dull mind, explosive physical pre-action',
    specialType: 'fuelle',
    duracion: '1 min',
    steps: [
      'Sit up straight or stand firm.',
      'Place your hands on your abdomen.',
      'Breathe in explosively through your nose (abdomen expands outwards).',
      'Exhale explosively through your nose (abdomen contracts aggressively).',
      'Repeat 30 times without stopping at a very dynamic pace.'
    ]
  },
  {
    id: 'fuego_02',
    name: 'Inner Flame',
    emoji: '🔥',
    rama: 'Fire Branch',
    estado: 'QUICK AWAKENING',
    color: '#EF4444',
    glowColor: 'rgba(239,68,68,0.35)',
    purpose: 'Transmutation & Inner Fire',
    subtitle: 'Like starting a high-performance engine.',
    description: 'Activates the central nervous system and prepares for maximum effort. Consists of 30 rapid, deep breaths followed by a prolonged breath retention at empty.',
    useCase: 'Quick wake-up, muscle explosiveness, mental sprint',
    specialType: 'kundalini',
    duracion: '2-3 min',
    steps: [
      'Take 30 deep, hyperventilating breaths through your nose.',
      'On the 30th breath: exhale ALL residual air.',
      'Hold empty apnea (no air) for as long as you can in a calm manner.',
      'Upon feeling the urge to breathe: inhale to 100%, hold full for 15 seconds and contract your pelvic floor upwards.',
      'Exhale slowly through your mouth and feel absolute clarity.'
    ]
  },
  {
    id: 'hierro_01',
    name: 'The Box',
    emoji: '⚙️',
    rama: 'Iron Branch',
    estado: 'LASER FOCUS',
    color: '#94A3B8',
    glowColor: 'rgba(148,163,184,0.35)',
    purpose: 'Synchronization & Balance',
    subtitle: 'Cool head, precise decision.',
    description: 'Synchronizes your heart rate and balances the nervous system. Ideal for dispersing stress and focusing analytical thinking.',
    useCase: 'Scattered, overwhelmed, before deep coding or studying',
    timing: { inhale: 4, hold: 4, exhale: 4, holdEmpty: 4 },
    duracion: '2 min',
    steps: [
      'Inhale through your nose counting to 4.',
      'Hold your breath with full lungs for 4 seconds.',
      'Exhale steadily and gently through your nose for 4 seconds.',
      'Keep lungs empty without air for 4 seconds.',
      'Repeat for 5 to 10 complete cycles.'
    ]
  },
  {
    id: 'viento_01',
    name: 'Double Burst',
    emoji: '🌪️',
    rama: 'Wind Branch',
    estado: 'PANIC BUTTON',
    color: '#38BDF8',
    glowColor: 'rgba(56,189,248,0.35)',
    purpose: 'Instant Stress Relief',
    subtitle: 'Stop stress in 30 seconds or less.',
    description: 'Purges residual CO2 from the lungs and activates the vagus nerve immediately. The fastest biological mechanism to stop anxiety.',
    useCase: 'Stressed to the limit, extreme frustration, anxiety',
    specialType: 'sigh',
    duracion: '30 sec',
    steps: [
      'Inhale quickly and deeply through your nose to 70%.',
      'Without expressing: take a quick second inhale through your nose to 100%.',
      'Exhale slowly and with pursed lips through your mouth.',
      'Feel your shoulders and heart rate drop immediately.',
      'Repeat 3 to 5 times.'
    ]
  },
  {
    id: 'roca_01',
    name: 'Reverse Pressure',
    emoji: '🪨',
    rama: 'Rock Branch',
    estado: 'KINETIC ARMOR',
    color: '#A78BFA',
    glowColor: 'rgba(167,139,250,0.35)',
    purpose: 'Stabilization & Pelvic Strength',
    subtitle: 'Generate a shield of strength before effort.',
    description: 'Increases intra-abdominal pressure and stabilizes the spine. Generates an internal armor of physical strength before lifting weight.',
    useCase: 'Pre-effort of maximum strength, heavy calisthenics',
    specialType: 'isometric',
    duracion: '10 sec',
    steps: [
      'Stand firm with feet shoulder-width apart.',
      'Inhale deeply through your nose.',
      'Contract the abdomen IN and DOWN.',
      'Lock the air (apnea full) squeezing the entire core musculature.',
      'Hold the tension for 10 seconds and then release explosively.'
    ]
  },
  {
    id: 'noche_01',
    name: 'Slow Descent',
    emoji: '🌙',
    rama: 'Night Branch',
    estado: 'HIBERNATION',
    color: '#818CF8',
    glowColor: 'rgba(129,140,248,0.35)',
    purpose: 'Deep Parasympathetic Activation',
    subtitle: 'Preparation for deep sleep and recovery.',
    description: 'Activates the parasympathetic system and prepares the body for a night of total restorative rest.',
    useCase: 'Tired but mind won\'t stop, insomnia, post-workday',
    timing: { inhale: 4, hold: 7, exhale: 8, holdEmpty: 0 },
    duracion: '3 min',
    steps: [
      'Lie down in your bed or sit comfortably in silence.',
      'Inhale through your nose silently counting 4 seconds.',
      'Hold the air suspended for 7 seconds.',
      'Exhale slowly through your mouth making a "shhh" sound for 8 seconds.',
      'Repeat a minimum of 4 cycles.'
    ]
  },
  {
    id: 'prana_surya',
    name: 'Surya Bhedana',
    emoji: '☀️',
    rama: 'Solar Pranic Branch',
    estado: 'THERMAL FIRE',
    color: '#F59E0B',
    glowColor: 'rgba(245,158,11,0.35)',
    purpose: 'Vital Heat & Hemispheric Dominance',
    subtitle: 'Inhale right nostril, hold full, exhale left nostril.',
    description: 'Stimulates Pingala Nadi, activates metabolic body heat, and ignites sharp executive analytical clarity.',
    useCase: 'Cold mornings, lethargy, lack of fire before competing or deciding',
    timing: { inhale: 4, hold: 8, exhale: 8, holdEmpty: 0 },
    duracion: '3 min',
    steps: [
      'Sit up straight with your spine erect.',
      'Close your left nostril with your ring finger.',
      'Inhale deeply through your right nostril for 4 seconds.',
      'Hold your breath with full lungs applying gentle Jalandhara Bandha (chin down) for 8 seconds.',
      'Open left nostril and exhale slowly for 8 seconds with right nostril closed.',
      'Repeat for 5 to 10 cycles.'
    ]
  },
  {
    id: 'prana_ujjayi',
    name: 'Ujjayi (Ocean Breath)',
    emoji: '🌊',
    rama: 'Ocean Wave Branch',
    estado: 'FLOW SERENITY',
    color: '#06B6D4',
    glowColor: 'rgba(6,182,212,0.35)',
    purpose: 'Continuous Vagal Tone & Mental Stillness',
    subtitle: 'Gentle glottic friction sounding like ocean waves.',
    description: 'Generates micro-resistance in the throat that deeply oxygenates alveoli and sends direct calming signals to the brainstem.',
    useCase: 'Chest tightness, racing mind, pre-meditation centering',
    timing: { inhale: 4, hold: 0, exhale: 4, holdEmpty: 0 },
    duracion: '3-5 min',
    steps: [
      'Breathe strictly through your nose with lips closed.',
      'Gently constrict your glottis (the back of your throat, as if fogging a mirror).',
      'Inhale smoothly for 4 seconds listening to the whisper of the ocean.',
      'Exhale smoothly for 4 seconds maintaining the soft throat vibration.',
      'Allow the mind to dissolve in the continuous rhythm.'
    ]
  },
  {
    id: 'prana_sitali',
    name: 'Sitali / Sitkari',
    emoji: '❄️',
    rama: 'Glacial Branch',
    estado: 'VAGAL COOLING',
    color: '#67E8F9',
    glowColor: 'rgba(103,232,249,0.35)',
    purpose: 'Thermoregulation & Rage Purging',
    subtitle: 'Inhale cool air through mouth, exhale warm through nose.',
    description: 'Lowers core body temperature, reduces blood pressure, and neutralizes emotional reactivity and anger.',
    useCase: 'Heat flushes, repressed anger, mental inflammation, burnout',
    timing: { inhale: 4, hold: 4, exhale: 8, holdEmpty: 0 },
    duracion: '2 min',
    steps: [
      'Roll your tongue into a tube (Sitali) or bring teeth together smiling gently (Sitkari).',
      'Inhale slowly through your mouth feeling the cold air hit your tongue for 4 seconds.',
      'Close your mouth and calmly hold the breath for 4 seconds.',
      'Exhale slowly all warm air through your nose for 8 seconds.',
      'Feel the thermal cool drop inside your skull.'
    ]
  },
  {
    id: 'prana_bhramari',
    name: 'Bhramari (Bee Breath)',
    emoji: '🐝',
    rama: 'Acoustic Branch',
    estado: 'NEURAL SILENCE',
    color: '#FBBF24',
    glowColor: 'rgba(251,191,36,0.35)',
    purpose: 'Nitric Oxide & Instant Disconnection',
    subtitle: 'Prolonged hum multiplying nitric oxide by 15x.',
    description: 'Acoustic humming vibration stimulates the paranasal sinuses, releases massive nitric oxide, and quiets the prefrontal cortex immediately.',
    useCase: 'Obsessive mental rumination, insomnia, sensory overload',
    timing: { inhale: 4, hold: 0, exhale: 8, holdEmpty: 0 },
    duracion: '2-3 min',
    steps: [
      'Gently close your ears with your thumbs (Shanmukhi Mudra).',
      'Inhale deeply and silently through your nose for 4 seconds.',
      'Exhale with sealed lips while emitting a steady, soft humming sound ("Mmmmm") for 8 seconds.',
      'Feel the vibration resonate inside the center of your skull.',
      'Repeat for 6 cycles.'
    ]
  },
  {
    id: 'prana_dirga',
    name: '3-Part Breath (Dirga)',
    emoji: '🧘',
    rama: 'Foundational Branch',
    estado: 'SOMATIC FOUNDATION',
    color: '#A855F7',
    glowColor: 'rgba(168,85,247,0.35)',
    purpose: 'Total Lung Capacity & Somatic Connection',
    subtitle: 'Sequential filling: belly, ribs, and high chest.',
    description: 'The irreplaceable physical foundation of all pranayama. Trains the biology to expand the diaphragm before activating the chest.',
    useCase: 'Shallow chest breathers, session onboarding, chronic anxiety',
    timing: { inhale: 6, hold: 2, exhale: 6, holdEmpty: 0 },
    duracion: '3 min',
    steps: [
      'Place one hand on your abdomen and one on your chest.',
      'Inhale first expanding the lower belly outwards (phase 1 - low).',
      'Continue inhaling expanding the ribcage laterally (phase 2 - middle).',
      'Finish by filling the upper collarbone area (phase 3 - high) for a total of 6 seconds.',
      'Hold full for 2 seconds in stillness.',
      'Exhale releasing everything in reverse order for 6 seconds.'
    ]
  },
  {
    id: 'medula_01',
    name: 'Bone Breathing (Gu Sui Xi)',
    emoji: '🦴',
    rama: 'Jing Branch (Bone Marrow)',
    estado: 'BIOELECTRIC DENSITY',
    color: '#F3D9A4',
    glowColor: 'rgba(243,217,164,0.35)',
    purpose: 'Marrow Cultivation, Vital Essence (Jing) & Longevity',
    subtitle: 'Qi follows Yi: draw vital energy deep into your skeletal marrow.',
    fundamento: 'Taoist Principle (Mantak Chia): "Qi follows Yi" — blood, bioelectric flow, and vitality concentrate wherever focused intention rests. The kidneys govern the bones and nourish marrow (Jing).',
    description: 'Taoist Bone Marrow Nei Kung technique (Mantak Chia) using focused mental intention (Yi) and somatic breathwork to channel bioelectric energy into the skeletal system, strengthening bone marrow, kidneys, and deep vital energy.',
    useCase: 'Adrenal fatigue, deep depletion, structural recovery, somatic meditation',
    timing: { inhale: 5, hold: 3, exhale: 6, holdEmpty: 2 },
    duracion: '5-10 min',
    steps: [
      'Step 1 — Posture & Setup: Lie down or sit with neck and spine aligned, loose clothes, barefoot, palms resting upwards.',
      'Step 2 — Breath Connection: Inhale slowly through the nose filling lungs and belly, then exhale with a gentle mouth sigh 3 times.',
      'Step 3 — Grounding Scan: Scan tension areas and dissolve all heaviness into the earth on every exhale.',
      'Step 4 — Sequential Bone Traversal: Breathe warmth into each bone from tip to base: Hands (left index finger → each finger → right hand) → Toes, Feet, Legs, Hips & Pelvis → Spine (tailbone to crown vertebra by vertebra) → Skull, Jaw & Ribs.',
      'Step 5 — Qi Follows Yi (Marrow Sponge): Visualize your skeleton absorbing clean energy like a luminous sponge on each inhale and radiating marrow vitality to muscles and skin on each exhale.',
      'Step 6 — Gentle Transition: Deepen your breath, wiggle fingers and toes slowly, and rise calmly carrying grounded vitality.'
    ]
  }
];

// ─── ÁRBOL DIAGNÓSTICO DEL ORÁCULO ──────────────────────────────────────────────
const ARBOL_ES = {
  pregunta1: { 
    texto: '¿Cuál es tu objetivo ahora mismo?', 
    opciones: [
      { label: 'Cambiar cómo me siento', icon: '💭', ruta: 'A' },
      { label: 'Prepararme para actuar', icon: '⚡', ruta: 'B' },
    ]
  },
  rutaA: { 
    texto: '¿Cuál es tu estado actual?', 
    opciones: [
      { label: 'Estresado / Al límite', icon: '😤', desc: 'Frustración, ansiedad, mente acelerada', resultado: 'viento_01' },
      { label: 'Apagado / Sin energía', icon: '😴', desc: 'Letargo, neblina mental, sin motivación', resultado: 'fuego_01' },
      { label: 'Disperso / Abrumado', icon: '😵', desc: 'Saturado, no sabes por dónde empezar', resultado: 'hierro_01' },
      { label: 'Desgaste profundo / Cultivar Jing', icon: '🦴', desc: 'Fatiga adrenal, revitalizar médula ósea y estructura interna', resultado: 'medula_01' },
      { label: 'Acelerado pero quiero dormir', icon: '🌙', desc: 'Cuerpo exhausto pero mente hiperactiva', resultado: 'noche_01' },
    ]
  },
  rutaB: { 
    texto: '¿A qué te enfrentas?', 
    opciones: [
      { label: 'Fuerza máxima / Impacto', icon: '💪🏼', desc: 'Calistenia pesada, sparring, sprint físico', resultado: 'roca_01' },
      { label: 'Trabajo profundo (Deep Work)', icon: '🧠', desc: 'Programación, escritura, diseño analítico', resultado: 'hierro_01' },
      { label: 'Explosividad / Sprint', icon: '🚀', desc: 'Reacción inmediata, foco competitivo', resultado: 'fuego_02' },
      { label: 'Recuperación estructural & Jing', icon: '🦴', desc: 'Recargar médula, riñones y vitalidad post-esfuerzo', resultado: 'medula_01' },
      { label: 'Recuperación post-jornada', icon: '🛌🏼', desc: 'Descompresión después de un día intenso', resultado: 'noche_01' },
    ]
  },
};

const ARBOL_EN = {
  pregunta1: { 
    texto: 'What is your goal right now?', 
    opciones: [
      { label: 'Change how I feel', icon: '💭', ruta: 'A' },
      { label: 'Prepare to act', icon: '⚡', ruta: 'B' },
    ]
  },
  rutaA: { 
    texto: 'What is your current state?', 
    opciones: [
      { label: 'Stressed / To the limit', icon: '😤', desc: 'Frustration, anxiety, racing mind', resultado: 'viento_01' },
      { label: 'Dull / Low energy', icon: '😴', desc: 'Lethargy, brain fog, lack of motivation', resultado: 'fuego_01' },
      { label: 'Scattered / Overwhelmed', icon: '😵', desc: 'Saturated, don\'t know where to start', resultado: 'hierro_01' },
      { label: 'Deep fatigue / Cultivate Jing', icon: '🦴', desc: 'Adrenal exhaustion, revitalize bone marrow and deep core', resultado: 'medula_01' },
      { label: 'Wired but want to sleep', icon: '🌙', desc: 'Exhausted body but hyperactive mind', resultado: 'noche_01' },
    ]
  },
  rutaB: { 
    texto: 'What are you facing?', 
    opciones: [
      { label: 'Max strength / Impact', icon: '💪🏼', desc: 'Heavy calisthenics, sparring, physical sprint', resultado: 'roca_01' },
      { label: 'Deep Work', icon: '🧠', desc: 'Programming, writing, analytical design', resultado: 'hierro_01' },
      { label: 'Explosiveness / Sprint', icon: '🚀', desc: 'Immediate reaction, competitive focus', resultado: 'fuego_02' },
      { label: 'Structural & Jing recovery', icon: '🦴', desc: 'Recharge bone marrow, kidneys and post-effort vitality', resultado: 'medula_01' },
      { label: 'Post-workday recovery', icon: '🛌🏼', desc: 'Decompression after an intense day', resultado: 'noche_01' },
    ]
  },
};

export function getMotoresTecnicas(lang) {
  const safeLang = lang || 'es';
  return safeLang.startsWith('en') ? MOTORES_TECNICAS_EN : MOTORES_TECNICAS_ES;
}

export function getArbol(lang) {
  const safeLang = lang || 'es';
  return safeLang.startsWith('en') ? ARBOL_EN : ARBOL_ES;
}

export function GlossaryTerm({ term, definition, children }) {
  const [showTooltip, setShowTooltip] = useState(false);
  return (
    <span 
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={() => setShowTooltip(!showTooltip)}
    >
      <span style={{ borderBottom: '1px dashed var(--gold-mid)', cursor: 'help', color: 'var(--white-soft)' }}>
        {children || term}
      </span>
      {showTooltip && (
        <span style={{
          position: 'absolute',
          bottom: '120%',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 15, 20, 0.96)',
          border: '1.5px solid var(--gold-mid)',
          borderRadius: 'var(--radius-md)',
          padding: '8px 12px',
          color: 'var(--white-soft)',
          fontSize: '0.62rem',
          lineHeight: 1.35,
          zIndex: 999,
          width: '240px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
          whiteSpace: 'normal',
          pointerEvents: 'none',
          textAlign: 'center'
        }}>
          {definition}
        </span>
      )}
    </span>
  );
}

export default function AlquimiaTab({ lang, tourPreview = false }) {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const activeLang = lang || 'es';
  const alquimiaSubTab = useRTGStore(state => state.alquimiaSubTab);
  const setAlquimiaSubTab = useRTGStore(state => state.setAlquimiaSubTab);
  const sub = alquimiaSubTab === 'alquimia' || !alquimiaSubTab ? 'vagal' : alquimiaSubTab;
  const setSub = (nextSub) => setAlquimiaSubTab(nextSub === 'alquimia' ? 'vagal' : nextSub);

  const [showAlquimiaInfo, setShowAlquimiaInfo] = useState(false);
  const [arsenalOpen, setArsenalOpen] = useState(false);
  const [activeArsenalTool, setActiveArsenalTool] = useState(null);
  const txt = t(activeLang, 'alquimia');
  const subtxt = t(activeLang, 'subconsciente');

  const [manifestAccepted, setManifestAccepted] = useState(
    () => !!localStorage.getItem("rtg_health_manifest_accepted")
  );

  // Check sessionStorage on mount to jump to 'proposito' if requested by SPEC goals flow
  useEffect(() => {
    if (typeof window !== 'undefined' && window.sessionStorage.getItem('rtg_open_spec_tab') === '1') {
      setAlquimiaSubTab('proposito');
    } else if (alquimiaSubTab === 'alquimia') {
      setAlquimiaSubTab('vagal');
    }
  }, []);

  // Escape handler for showAlquimiaInfo modal
  useEffect(() => {
    if (!showAlquimiaInfo) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowAlquimiaInfo(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAlquimiaInfo]);

  const PRIMARY_TABS = [
    { id: 'vagal', Icon: Wind, label: activeLang.startsWith('en') ? 'Vagal' : 'Vagal' },
    { id: 'neidan', Icon: Flame, label: 'Qi → Shen' },
    { id: 'kuji', Icon: Hand, label: 'Kuji-in' },
    { id: 'proposito', Icon: Compass, label: activeLang.startsWith('en') ? 'Purpose' : 'Propósito' },
  ];

  const ARSENAL_TOOLS = [
    { id: 'codex', Icon: ScrollText, label: activeLang.startsWith('en') ? 'Codex' : 'Códice' },
    { id: 'nutricion', Icon: Utensils, label: activeLang.startsWith('en') ? 'Tactical Nutrition' : 'Nutrición Táctica' },
    { id: 'libros', Icon: BookOpen, label: activeLang.startsWith('en') ? 'Books' : 'Libros' },
    { id: 'relaciones', Icon: Users, label: activeLang.startsWith('en') ? 'Social Empire' : 'Imperio Social' },
    { id: 'sincronia', Icon: Sparkles, label: activeLang.startsWith('en') ? 'Synchronicity' : 'Sincronía' },
    { id: 'subconsciente', Icon: Moon, label: activeLang.startsWith('en') ? 'Subconscious' : 'Subconsciente' },
    { id: 'mentalidad', Icon: Brain, label: activeLang.startsWith('en') ? 'Mind' : 'Mente' },
  ];

  const tabTitles = {
    vagal: {
      title: activeLang.startsWith('en') ? 'Vagal Alchemy' : 'Alquimia Vagal',
      subtitle: activeLang.startsWith('en') ? 'BIOENERGETIC & AUTONOMIC CHAMBER' : 'CÁMARA DE REGULACIÓN VAGAL & BIOENERGÉTICA',
      Icon: Wind,
      desc: activeLang.startsWith('en') 
        ? 'Somatic energy control, breathwork, and emotional transmutation.' 
        : 'Control de energía somática, respiración autonómica y transmutación emocional.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Sovereignty & Transmutation:' : 'Soberanía y Transmutación:', text: activeLang.startsWith('en') ? 'Convert base emotions into willpower and sign sovereign focus contracts.' : 'Transmuta deseos descontrolados y firma pactos solemnes de enfoque.' },
        { label: activeLang.startsWith('en') ? 'Bioenergetic Triad:' : 'Tríada Bioenergética:', text: activeLang.startsWith('en') ? 'Hyperoxygenation, Stoic calibration, and emergency grounding.' : 'Hiperoxigenación, calibración estoica y protocolos vagales de emergencia.' },
        { label: activeLang.startsWith('en') ? 'Mudra Code:' : 'Códice de Mudras:', text: activeLang.startsWith('en') ? 'Energetic hand positions connected to specific brain activation regions.' : 'Gestos neuromotores conectados a zonas específicas de estimulación.' }
      ]
    },
    neidan: {
      title: activeLang.startsWith('en') ? 'Qi → Shen Refinement' : 'Refinamiento Qi → Shen',
      subtitle: activeLang.startsWith('en') ? 'FROM SCATTERED VITALITY TO STABLE CLARITY' : 'DE VITALIDAD DISPERSA A CLARIDAD MENTAL ESTABLE',
      Icon: Flame,
      desc: activeLang.startsWith('en')
        ? 'Classical Neidan 3-phase protocol with mandatory lower Dan Tian grounding.'
        : 'Protocolo clásico Neidan de 3 fases con cierre obligatorio en el Dan Tian Inferior.',
      bullets: [
        { label: 'San Bao (Jing · Qi · Shen):', text: 'Estabiliza la base abdominal antes de elevar la claridad hacia Baihui.' },
        { label: 'Cierre Obligatorio (90s):', text: 'Toda sesión desciende y sella el calor en el Dan Tian Inferior antes de abrir los ojos.' }
      ]
    },
    kuji: {
      title: 'Kuji-in · 9 Sellos',
      subtitle: activeLang.startsWith('en') ? '60–90S SOMATIC-COGNITIVE ANCHORING' : 'ANCLAJE SOMÁTICO-COGNITIVO DE 60–90 S ANTES DE EJECUTAR',
      Icon: Hand,
      desc: activeLang.startsWith('en')
        ? 'Motor-respiratory routine to induce focus under pressure.'
        : 'Rutina motora-respiratoria para inducir foco inmediato bajo presión.',
      bullets: [
        { label: 'Ritual Pre-Foco 60s:', text: 'Secuencia guiada Rin (20s) → Pyō (20s) → Retsu (20s) antes de entrar en Deep Work.' },
        { label: 'Matriz de 9 Sellos:', text: 'Esquemas lineales dorados con pauta respiratoria y frase de anclaje por arquetipo.' }
      ]
    },
    codex: {
      title: activeLang.startsWith('en') ? 'The Dynamic Codex' : 'El Códice Dinámico',
      subtitle: activeLang.startsWith('en') ? 'CLASSICAL WISDOM + YOUR INDIVIDUAL PHILOSOPHY' : 'SABIDURÍA CLÁSICA + TU FILOSOFÍA INDIVIDUAL',
      Icon: ScrollText,
      desc: activeLang.startsWith('en')
        ? 'Your living book of sovereign rules, mental models, and decisions.'
        : 'Tu libro viviente de reglas soberanas, modelos mentales y decisiones.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Transcendental Decisions:' : 'Decisiones Trascendentales:', text: activeLang.startsWith('en') ? 'Log pivotal decisions with expected value and emotional state.' : 'Registra decisiones estratégicas calculando valor esperado y serenidad.' },
        { label: activeLang.startsWith('en') ? 'Premeditatio Malorum:' : 'Premeditatio Malorum:', text: activeLang.startsWith('en') ? 'Deconstruct worst-case scenarios before they happen.' : 'Desactiva el miedo analizando y neutralizando el peor escenario posible.' }
      ]
    },
    nutricion: {
      title: activeLang.startsWith('en') ? 'Tactical Nutrition' : 'Nutrición Táctica',
      subtitle: activeLang.startsWith('en') ? 'TACTICAL NUTRITION FOR THE SOVEREIGN’S BRAIN' : 'BIOENERGÍA ESTRATÉGICA & COMBUSTIBLE DE LEYENDA',
      Icon: Utensils,
      desc: activeLang.startsWith('en')
        ? 'Precision metabolic fueling and circadian nutritional timing.'
        : 'Combustible metabólico de precisión y crononutrición circadiana.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Circadian Windows:' : 'Ventanas Circadianas:', text: activeLang.startsWith('en') ? 'Sync food intake with peak insulin sensitivity.' : 'Sincroniza ingestas con la máxima sensibilidad a la insulina.' },
        { label: activeLang.startsWith('en') ? 'Fuel Quality:' : 'Calidad de Combustible:', text: activeLang.startsWith('en') ? 'Prioritize nutrient density and clean energetic output.' : 'Prioriza densidad nutricional y suprime picos de glucosa.' }
      ]
    },
    libros: {
      title: activeLang.startsWith('en') ? 'Library of the Soul' : 'Biblioteca del Ser',
      subtitle: activeLang.startsWith('en') ? 'SOUL NOURISHMENT — ACCUMULATED WISDOM' : 'ALIMENTO DEL ALMA — SABIDURÍA ACUMULADA',
      Icon: BookOpen,
      desc: activeLang.startsWith('en')
        ? 'Read, reflect, and assimilate foundational works of human mastery.'
        : 'Lee, reflexiona y asimila obras fundamentales de la maestría humana.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Compound Knowledge:' : 'Conocimiento Compuesto:', text: activeLang.startsWith('en') ? 'Each page read is capital deposited in your mental fortress.' : 'Cada página leída es capital depositado en tu fortaleza mental.' }
      ]
    },
    proposito: {
      title: activeLang.startsWith('en') ? 'Sovereign Purpose' : 'Propósito Soberano',
      subtitle: activeLang.startsWith('en') ? 'SOUL DIMENSION — YOUR NORTH DIRECTION' : 'DIMENSIÓN DEL ALMA — TU NORTE ESTRATÉGICO',
      Icon: Compass,
      desc: activeLang.startsWith('en')
        ? 'Align your daily actions with your lifelong Ikigai and strategic compass.'
        : 'Alinea tus acciones diarias con tu Ikigai, Metas SPEC y brújula estratégica.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Ikigai Map:' : 'Mapa Ikigai:', text: activeLang.startsWith('en') ? 'Intersection of what you love, what you are good at, and what the world needs.' : 'Intersección de pasión, maestría, necesidad del mundo y retribución.' },
        { label: activeLang.startsWith('en') ? 'Monthly Compass:' : 'Brújula Mensual:', text: activeLang.startsWith('en') ? 'Monthly strategic recalibration across 5 existential pillars.' : 'Recalibración estratégica mensual en 5 pilares vitales.' }
      ]
    },
    relaciones: {
      title: activeLang.startsWith('en') ? 'Social Empire' : 'Imperio Social',
      subtitle: activeLang.startsWith('en') ? 'YOUR CIRCLE SHAPES YOUR DESTINY' : 'TU CÍRCULO FORJA TU DESTINO',
      Icon: Users,
      desc: activeLang.startsWith('en')
        ? 'Nurture your closest 15 relationships with intentional presence.'
        : 'Cultiva tus 15 relaciones clave con presencia intencional.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Dunbar Allocation:' : 'Asignación Dunbar:', text: activeLang.startsWith('en') ? 'Track quality time invested in high-value allies and family.' : 'Mide el tiempo de calidad invertido en aliados y personas sagradas.' }
      ]
    },
    sincronia: {
      title: activeLang.startsWith('en') ? 'Synchronicity Log' : 'Bitácora de Sincronía',
      subtitle: activeLang.startsWith('en') ? 'PORTAL 11:11 & SOVEREIGN MANIFESTATION' : 'PORTAL 11:11 & MANIFESTACIÓN SOBERANA',
      Icon: Sparkles,
      desc: activeLang.startsWith('en')
        ? 'Record meaningful coincidences and calibrate your reticular activation system.'
        : 'Registra coincidencias y calibra tu sistema de activación reticular.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Signs & Signals:' : 'Señales & Sincronías:', text: activeLang.startsWith('en') ? 'Log repeating numbers, serendipities, and intuitive insights.' : 'Documenta números maestros, sincronicidades e intuiciones clave.' }
      ]
    },
    subconsciente: {
      title: activeLang.startsWith('en') ? 'Subconscious' : 'Subconsciente',
      subtitle: activeLang.startsWith('en') ? 'REPROGRAM YOUR SUBCONSCIOUS MIND' : 'REPROGRAMA TU MENTE SUBCONSCIENTE',
      Icon: Moon,
      desc: activeLang.startsWith('en')
        ? 'Nightly SATS, circadian calculations, and binaural neural entrainment.'
        : 'SATS nocturno, cálculo circadiano y arrastre neuronal con ondas binaurales.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Nightly SATS:' : 'SATS Nocturno:', text: activeLang.startsWith('en') ? 'State Akin to Sleep visualization before slumber.' : 'Visualización en estado previo al sueño para impregnar el subconsciente.' },
        { label: activeLang.startsWith('en') ? 'Binaural Entrainment:' : 'Ondas Binaurales:', text: activeLang.startsWith('en') ? 'Delta, Theta, and Alpha frequencies for deep states.' : 'Frecuencias Delta, Theta y Alfa para estados mentales profundos.' }
      ]
    },
    mentalidad: {
      title: activeLang.startsWith('en') ? 'Mindset & Models' : 'Mentalidad & Modelos',
      subtitle: activeLang.startsWith('en') ? 'TRAIN YOUR COGNITIVE FOCUS AND FORGE RESILIENCE' : 'ENTRENA TU ENFOQUE COGNITIVO Y FORJA RESILIENCIA',
      Icon: Brain,
      desc: activeLang.startsWith('en')
        ? 'Stoic cognitive training, apnea tables, and sovereign mental frameworks.'
        : 'Entrenamiento cognitivo estoico, tablas de apnea y modelos mentales.',
      bullets: [
        { label: activeLang.startsWith('en') ? 'Apnea Tables:' : 'Tablas de Apnea:', text: activeLang.startsWith('en') ? 'Hypoxia tolerance and vagal nerve stimulation under stress.' : 'Tolerancia a la hipoxia y activación del nervio vago bajo estrés.' }
      ]
    }
  };

  const isPrimarySub = ['vagal', 'neidan', 'kuji', 'proposito'].includes(sub);
  const currentHeader = tabTitles[sub] || tabTitles.vagal;
  const HeaderIcon = currentHeader.Icon || Wind;

  // Durante el tour mostramos el contenido (preview) sin marcar el manifiesto
  // como aceptado: el gate de salud sigue intacto una vez termina el tour.
  if (!manifestAccepted && !tourPreview) {
    return (
      <HealthManifest
        onAccept={() => {
          localStorage.setItem("rtg_health_manifest_accepted", "true");
          setManifestAccepted(true);
        }}
        onCancel={() => {
          useRTGStore.getState().setActiveTab('tracker');
        }}
      />
    );
  }

  const effectivePrimary = isPrimarySub ? sub : 'vagal';
  const effectiveArsenal = !isPrimarySub ? sub : activeArsenalTool;

  return (
    <div id="alquimia-container" className="animate-fadeUp" style={{ padding: '0 20px 24px', minHeight: '100%' }}>
      
      {/* Cabecera Principal Alquimia (Carbon & Gold, cero emojis) */}
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '18px', width: '100%' }}>
        <h3 
          className="display-lg" 
          onClick={() => setShowAlquimiaInfo(true)}
          style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          title={activeLang.startsWith('en') ? 'Click for info' : 'Clic para info'}
        >
          <HeaderIcon size={22} color="#F5D061" />
          <span>{currentHeader.title}</span>
        </h3>
        <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', marginTop: '4px', margin: 0, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {currentHeader.subtitle}
        </p>
      </div>

      {/* BARRA UNIFICADA DE 4 SUBPESTAÑAS CARBON & GOLD (sin truncamiento) */}
      <div
        id="alquimia-subtab-bar"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '6px',
          background: '#0B0B0D',
          border: '1px solid rgba(212, 175, 55, 0.28)',
          borderRadius: '12px',
          padding: '5px',
          marginBottom: '10px'
        }}
      >
        {PRIMARY_TABS.map(tabItem => {
          const TabIcon = tabItem.Icon;
          const isActive = effectivePrimary === tabItem.id && !effectiveArsenal;
          return (
            <button
              key={tabItem.id}
              id={`alquimia-subtab-${tabItem.id}`}
              type="button"
              onClick={() => {
                setActiveArsenalTool(null);
                setSub(tabItem.id);
              }}
              style={{
                background: isActive ? 'linear-gradient(135deg, #D4AF37 0%, #F5D061 100%)' : 'transparent',
                color: isActive ? '#0B0B0D' : '#F5F5F7',
                border: isActive ? '1px solid #F5D061' : '1px solid transparent',
                borderRadius: '8px',
                padding: '9px 4px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontWeight: isActive ? 900 : 700,
                fontSize: '0.68rem',
                letterSpacing: '0.02em',
                lineHeight: 1.15,
                textAlign: 'center',
                transition: 'all 0.2s ease'
              }}
            >
              <TabIcon size={15} color={isActive ? '#0B0B0D' : '#D4AF37'} strokeWidth={2.2} />
              <span>{tabItem.label}</span>
            </button>
          );
        })}
      </div>

      {/* BARRA VISIBLE DE ARSENAL COMPLEMENTARIO (Libros, Nutrición, Códice, Mente, etc.) */}
      <div
        id="alquimia-arsenal-bar"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          justifyContent: 'center',
          marginBottom: '18px'
        }}
      >
        {ARSENAL_TOOLS.map(tool => {
          const ToolIcon = tool.Icon;
          const selected = effectiveArsenal === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              id={`alquimia-arsenal-${tool.id}`}
              onClick={() => {
                if (selected) {
                  setActiveArsenalTool(null);
                  setSub('vagal');
                } else {
                  setActiveArsenalTool(tool.id);
                  setSub('vagal');
                }
              }}
              style={{
                background: selected ? 'rgba(212, 175, 55, 0.2)' : 'rgba(11, 11, 13, 0.85)',
                border: `1px solid ${selected ? '#F5D061' : 'rgba(212, 175, 55, 0.25)'}`,
                borderRadius: '999px',
                padding: '6px 11px',
                color: selected ? '#F5D061' : '#E5E7EB',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.66rem',
                fontWeight: selected ? 800 : 600,
                transition: 'all 0.18s ease'
              }}
            >
              <ToolIcon size={13} color={selected ? '#F5D061' : '#D4AF37'} />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. VAGAL + ARSENAL COMPLEMENTARIO */}
      {effectivePrimary === 'vagal' && (
        <div id="alquimia-view-vagal">
          {!effectiveArsenal && <CamaraAlquimiaView lang={lang} hideHeader={true} />}

          {/* Compact Collapsible Section: Arsenal Complementario */}
          <div
            id="alquimia-arsenal-complementario"
            style={{
              marginTop: '24px',
              background: '#0B0B0D',
              border: '1px solid rgba(212, 175, 55, 0.26)',
              borderRadius: '14px',
              overflow: 'hidden'
            }}
          >
            <button
              type="button"
              onClick={() => setArsenalOpen(prev => !prev)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                color: '#F5D061'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={16} color="#D4AF37" />
                <span style={{ fontSize: '0.74rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {activeLang.startsWith('en') ? 'Complementary Arsenal' : 'Arsenal Complementario'}
                </span>
              </div>
              {arsenalOpen || effectiveArsenal ? <ChevronUp size={16} color="#D4AF37" /> : <ChevronDown size={16} color="#D4AF37" />}
            </button>

            {(arsenalOpen || effectiveArsenal) && (
              <div style={{ padding: '12px 14px 16px', borderTop: '1px solid rgba(212, 175, 55, 0.14)' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))',
                    gap: '8px',
                    marginBottom: effectiveArsenal ? '16px' : 0
                  }}
                >
                  {ARSENAL_TOOLS.map(tool => {
                    const ToolIcon = tool.Icon;
                    const selected = effectiveArsenal === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        id={`alquimia-arsenal-${tool.id}`}
                        onClick={() => {
                          if (selected) {
                            setActiveArsenalTool(null);
                            if (!isPrimarySub) setSub('vagal');
                          } else {
                            setActiveArsenalTool(tool.id);
                            if (!isPrimarySub) setSub('vagal');
                          }
                        }}
                        style={{
                          background: selected ? 'rgba(212, 175, 55, 0.16)' : 'rgba(255, 255, 255, 0.02)',
                          border: `1px solid ${selected ? '#F5D061' : 'rgba(212, 175, 55, 0.2)'}`,
                          borderRadius: '9px',
                          padding: '9px 10px',
                          color: selected ? '#F5D061' : '#F5F5F7',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '7px',
                          fontSize: '0.68rem',
                          fontWeight: selected ? 800 : 600,
                          textAlign: 'left'
                        }}
                      >
                        <ToolIcon size={14} color="#D4AF37" style={{ flexShrink: 0 }} />
                        <span>{tool.label}</span>
                      </button>
                    );
                  })}
                </div>

                {effectiveArsenal && (
                  <div
                    id={`alquimia-view-${effectiveArsenal}`}
                    style={{
                      borderTop: '1px solid rgba(212, 175, 55, 0.18)',
                      paddingTop: '16px',
                      minHeight: '120px'
                    }}
                  >
                    {effectiveArsenal === 'sincronia' ? (
                      <SincroniaView lang={lang} hideHeader={false} />
                    ) : (
                      <Suspense fallback={<div style={{ minHeight: '120px' }} />}>
                        {effectiveArsenal === 'codex' && <CodexTab hideHeader={false} />}
                        {effectiveArsenal === 'nutricion' && <NutricionView lang={lang} hideHeader={false} />}
                        {effectiveArsenal === 'libros' && <BibliotecaTab lang={lang} embedded={true} hideHeader={false} />}
                        {effectiveArsenal === 'relaciones' && <CirculoImperioView hideHeader={false} />}
                        {effectiveArsenal === 'subconsciente' && <SubconscienteView lang={lang} hideHeader={false} />}
                        {effectiveArsenal === 'mentalidad' && <MentalidadView lang={lang} hideHeader={false} />}
                      </Suspense>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. NEIDAN (Qi -> Shen) */}
      {effectivePrimary === 'neidan' && (
        <div id="alquimia-view-neidan" style={{ minHeight: '120px' }}>
          <Suspense fallback={<div style={{ minHeight: '120px' }} />}>
            <NeidanSession />
          </Suspense>
        </div>
      )}

      {/* 3. KUJI-IN */}
      {effectivePrimary === 'kuji' && (
        <div id="alquimia-view-kuji" style={{ minHeight: '120px' }}>
          <Suspense fallback={<div style={{ minHeight: '120px' }} />}>
            <KujiInAnchor />
          </Suspense>
        </div>
      )}

      {/* 4. PROPÓSITO */}
      {effectivePrimary === 'proposito' && (
        <div id="alquimia-view-proposito" style={{ minHeight: '120px' }}>
          <Suspense fallback={<div style={{ minHeight: '120px' }} />}>
            <PropositoView hideHeader={true} />
          </Suspense>
        </div>
      )}

      {/* Modal Informativo del Módulo */}
      {showAlquimiaInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowAlquimiaInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: '#0B0B0D', border: '1.5px solid #D4AF37',
            borderRadius: 'var(--radius-lg)', padding: '20px', maxWidth: '340px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,175,55,0.2)',
            display: 'flex', flexDirection: 'column', gap: '10px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2px' }}>
              <HeaderIcon size={30} color="#F5D061" />
            </div>
            <h4 style={{ margin: 0, color: '#F5D061', fontSize: '1.05rem', fontWeight: 800 }}>
              {currentHeader.title}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {currentHeader.desc || currentHeader.subtitle}
            </p>
            {currentHeader.bullets && (
              <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {currentHeader.bullets.map((b, i) => (
                  <p key={i} style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                    <Zap size={13} color="#D4AF37" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span><strong>{b.label}</strong> {b.text}</span>
                  </p>
                ))}
              </div>
            )}
            <button 
              onClick={() => setShowAlquimiaInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '10px', borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, #D4AF37, #F5D061)', border: 'none', color: '#0B0B0D',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              {activeLang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// COMPONENTE: POLO A TIERRA MODAL DE EMERGENCIA (FULL SCREEN INTERACTIVE)
// ─────────────────────────────────────────────────────────────────────────────
export function PoloATierraModal({ isOpen, onClose, streak }) {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const [step, setStep] = useState(1); // 1: Temperature shock, 2: 54321 Grounding, 3: Calming Breath, 4: Sovereignty Contract
  const [shockDone, setShockDone] = useState(false);
  const [g1, setG1] = useState('');
  const [g2, setG2] = useState('');
  const [g3, setG3] = useState('');
  const [g4, setG4] = useState('');
  const [g5, setG5] = useState('');
  const [signature, setSignature] = useState('');
  const [temptation, setTemptation] = useState('');
  
  const storeLang = useRTGStore(state => state.lang);
  const activeLang = storeLang || 'es';
  
  // Breathing variables
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('idle'); // 'idle', 'inhale', 'hold', 'exhale'
  const [timeLeft, setTimeLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [breathDone, setBreathDone] = useState(false);
  const timerRef = useRef(null);

  const getSovereignName = () => {
    try {
      const user = JSON.parse(localStorage.getItem('rtg_google_user'));
      return user?.name || 'Soberano';
    } catch (e) {
      return 'Soberano';
    }
  };

  const now = new Date();
  const time = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

  useEffect(() => {
    if (isPlaying && isOpen && step === 3) {
      // 10Hz Alpha differential + Brown Noise + WakeLock
      startAcousticShield({ baseFreq: 160, beatFreq: 10, brownNoise: true, binauralVolume: 0.05 });
    } else {
      stopAcousticShield();
    }
    return () => stopAcousticShield();
  }, [isPlaying, step, isOpen]);

  useEffect(() => {
    if (isPlaying && isOpen && step === 3 && currentPhase !== 'idle') {
      playBreathPhaseCue(currentPhase, true);
    }
  }, [currentPhase, isPlaying, isOpen, step]);

  // Calming breath 4-7-8 timing
  const bp = { inhale: 4, hold: 7, exhale: 8 };

  useEffect(() => {
    if (!isPlaying) {
      clearInterval(timerRef.current);
      return;
    }

    if (currentPhase === 'idle') {
      setCurrentPhase('inhale');
      setTimeLeft(bp.inhale);
    }

    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          let nextPhase = 'inhale';
          let nextTime = bp.inhale;

          if (currentPhase === 'inhale') {
            nextPhase = 'hold';
            nextTime = bp.hold;
          } else if (currentPhase === 'hold') {
            nextPhase = 'exhale';
            nextTime = bp.exhale;
          } else if (currentPhase === 'exhale') {
            nextPhase = 'inhale';
            nextTime = bp.inhale;
            setCycles(c => {
              if (c >= 2) { // 3 cycles (0, 1, 2)
                clearInterval(timerRef.current);
                setIsPlaying(false);
                setBreathDone(true);
                return 3;
              }
              return c + 1;
            });
          }

          setCurrentPhase(nextPhase);
          return nextTime;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isPlaying, currentPhase]);

  // Escape key handler for PoloATierraModal
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleProtectStreak = () => {
    // 🛡️ GUARDAR COMPROMISO AL 100% PARA SALVAR RACHA
    const key = getScopedKey(getTodayKey());
    const existing = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ ...existing, progress: 100, closed: true }));
    onClose();
  };

  const handleSignContract = () => {
    try {
      const contracts = JSON.parse(localStorage.getItem('rtg_sovereignty_contracts') || '[]');
      contracts.push({
        id: Date.now(),
        name: getSovereignName(),
        temptation: temptation || 'ceder ante el impulso',
        timestamp: new Date().toISOString(),
        time,
        date,
        signature: signature
      });
      localStorage.setItem('rtg_sovereignty_contracts', JSON.stringify(contracts));
    } catch (e) {
      console.error(e);
    }
    
    handleProtectStreak();
    alert(VOICE.success_contract_signed);
  };

  const orbScale = currentPhase === 'inhale' ? 'scale(1.35)' : currentPhase === 'hold' ? 'scale(1.15)' : currentPhase === 'exhale' ? 'scale(0.7)' : 'scale(1)';
  const orbGlow = currentPhase === 'inhale' ? '0 0 50px #38BDF8, inset 0 0 25px #38BDF8' : currentPhase === 'hold' ? '0 0 35px #D4A853, inset 0 0 15px #D4A853' : currentPhase === 'exhale' ? '0 0 20px rgba(56,189,248,0.2)' : '0 0 15px rgba(255,255,255,0.05)';

  return (
    <div style={{ position: 'fixed', inset: 0, background: isLight ? 'rgba(245, 239, 235, 0.98)' : 'rgba(5,5,7,0.98)', backdropFilter: 'blur(12px)', zIndex: 99999, overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: '24px 20px' }}>
      <div style={{ width: '100%', maxWidth: '440px', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <AlertOctagon size={20} color="#FB7185" className="streak-flame" />
            <span style={{ fontSize: '0.7rem', fontWeight: 900, color: '#FB7185', letterSpacing: '0.15em' }}>{activeLang.startsWith('en') ? 'CRISIS PROTOCOL' : 'PROTOCOLO DE CRISIS'}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}>
            <X size={22} />
          </button>
        </div>

        {/* Info Box */}
        <div style={{ padding: '16px', background: 'rgba(251,113,133,0.08)', border: '1px solid rgba(251,113,133,0.25)', borderRadius: 'var(--radius-lg)', textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 300, color: 'var(--white-soft)', letterSpacing: '0.04em', margin: '0 0 6px' }}>{activeLang.startsWith('en') ? 'STOP THE URGE NOW' : 'FRENA EL IMPULSO AHORA'}</h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '12px' }}>
            {activeLang.startsWith('en') ? 'An urge lasts on average 5 minutes. Do not throw away weeks of consistency. Your safety net is ready.' : 'Un impulso dura en promedio 5 minutos. No tires por la borda semanas de consistencia. Tu red de seguridad está lista.'}
          </p>
          <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center', background: 'rgba(212,168,83,0.1)', border: '1px solid rgba(212,168,83,0.2)', padding: '6px 16px', borderRadius: '99px' }}>
            <span className="streak-flame">🔥</span>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--gold-mid)', letterSpacing: '0.05em' }}>{activeLang.startsWith('en') ? 'STREAK AT STAKE: ' : 'RACHA EN JUEGO: '}{streak} {activeLang.startsWith('en') ? 'DAYS' : 'DÍAS'}</span>
          </div>
        </div>

        {/* Step Progress indicators */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '24px' }}>
          {[1, 2, 3, 4].map(s => (
            <div key={s} style={{ flex: 1, height: '4px', borderRadius: '2px', background: step >= s ? '#FB7185' : 'rgba(255,255,255,0.06)' }} />
          ))}
        </div>

        {/* ── PASO 1: CHOQUE TÉRMICO ── */}
        {step === 1 && (
          <div className="animate-fadeIn" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(56,189,248,0.1)', border: '1px solid #38BDF844', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Droplets size={22} color="#38BDF8" />
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--white-soft)', textAlign: 'center', marginBottom: '10px' }}>{activeLang.startsWith('en') ? 'STEP 1: SOMATIC BIOLOGICAL RESET' : 'PASO 1: RESET BIOLÓGICO SOMÁTICO'}</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, textAlign: 'center' }}>
                {activeLang.startsWith('en') ? 'Go to the bathroom immediately. **Wash your face with extremely cold water** or put ice on your neck for 15 seconds.' : 'Ve al baño de inmediato. **Lávate la cara con agua extremadamente fría** o ponte un hielo en la nuca por 15 segundos.'}
              </p>
              <div style={{ margin: '16px 0 0', padding: '12px', background: 'rgba(56,189,248,0.03)', borderLeft: '3px solid #38BDF8', borderRadius: '6px', fontSize: '0.7rem', color: '#38BDF8', lineHeight: 1.4 }}>
                <strong>{activeLang.startsWith('en') ? 'Why does it work?' : '¿Por qué funciona?'}</strong> {activeLang.startsWith('en') ? 'This triggers the Mammalian Dive Reflex, slowing down your heartbeat and calming the sympathetic nervous system in seconds.' : 'Esto despierta el Reflejo de Inmersión Mamífero, desacelerando los latidos de tu corazón y calmando el sistema nervioso simpático en segundos.'}
              </div>
              
              <div style={{ margin: '12px 0 0', padding: '12px', background: 'rgba(251,113,133,0.05)', borderLeft: '3px solid #FB7185', borderRadius: '6px', fontSize: '0.68rem', color: '#FB7185', lineHeight: 1.4 }}>
                <strong>{activeLang.startsWith('en') ? '⚠️ MEDICAL WARNING / HYPERTENSION:' : '⚠️ ADVERTENCIA MÉDICA / HIPERTENSIÓN:'}</strong> {activeLang.startsWith('en') ? 'Sudden exposure to extreme cold can momentarily raise blood pressure. If you have severe hypertension, avoid cold water and go directly to Step 2.' : 'La exposición súbita al frío extremo puede elevar momentáneamente la presión arterial o alterar el pulso cardíaco de forma abrupta. Si padeces de hipertensión severa o problemas cardiovasculares, evita el agua fría y avanza directamente al Paso 2 (Reset Cognitivo).'}
              </div>
            </div>
            
            <button 
              onClick={() => { setStep(2); setShockDone(true); }}
              className="btn-gold" 
              style={{ width: '100%', padding: '16px', background: '#38BDF8', color: '#000', borderRadius: '14px', marginTop: '20px' }}
            >
              {activeLang.startsWith('en') ? 'THERMAL SHOCK COMPLETED' : 'CHOQUE TÉRMICO REALIZADO'}
            </button>
          </div>
        )}

        {/* ── PASO 2: COGNITIVO 5-4-3-2-1 ── */}
        {step === 2 && (
          <div className="animate-fadeIn" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(167,139,250,0.1)', border: '1px solid #A78BFA44', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <Brain size={22} color="#A78BFA" />
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--white-soft)', textAlign: 'center', marginBottom: '6px' }}>{activeLang.startsWith('en') ? 'STEP 2: 5-4-3-2-1 COGNITIVE DIVERSION' : 'PASO 2: DESVIACIÓN COGNITIVA 5-4-3-2-1'}</h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', textAlign: 'center', marginBottom: '16px' }}>
                {activeLang.startsWith('en') ? 'Force your prefrontal lobe to take control back. Answer the following physical presence questions.' : 'Fuerza a tu lóbulo prefrontal a retomar el control. Completa las siguientes preguntas de presencia física.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>5 COSAS QUE VES AHORA MISMO (SEPARA CON COMAS)</label>
                  <input type="text" value={g1} onChange={e => setG1(e.target.value)} placeholder={VOICE.ph_grounding_see} className="input-luxury" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>4 COSAS QUE SIENTES FÍSICAMENTE (EJ. TEXTURA DE ROPA)</label>
                  <input type="text" value={g2} onChange={e => setG2(e.target.value)} placeholder={VOICE.ph_grounding_touch} className="input-luxury" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>3 SONDOS QUE ALCANZAS A OÍR</label>
                  <input type="text" value={g3} onChange={e => setG3(e.target.value)} placeholder={VOICE.ph_grounding_hear} className="input-luxury" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>2 TEXTURAS U OLORES QUE DETECTAS</label>
                  <input type="text" value={g4} onChange={e => setG4(e.target.value)} placeholder={VOICE.ph_grounding_smell} className="input-luxury" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>1 EMOCIÓN CONSTRUCTIVA QUE ELIGES AHORA</label>
                  <input type="text" value={g5} onChange={e => setG5(e.target.value)} placeholder={VOICE.ph_grounding_feel} className="input-luxury" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} />
                </div>
              </div>
            </div>

            <button 
              onClick={() => setStep(3)}
              disabled={!g1 || !g2 || !g3 || !g4 || !g5}
              className="btn-gold" 
              style={{ width: '100%', padding: '16px', background: (g1 && g2 && g3 && g4 && g5) ? '#A78BFA' : 'rgba(255,255,255,0.04)', color: (g1 && g2 && g3 && g4 && g5) ? '#000' : 'var(--white-dim)', border: 'none', borderRadius: '14px', marginTop: '20px', cursor: 'pointer' }}
            >
              {activeLang.startsWith('en') ? 'COGNITIVE GROUNDING COMPLETED' : 'POLO A TIERRA COGNITIVO COMPLETADO'}
            </button>
          </div>
        )}

        {/* ── PASO 3: RESPIRACIÓN 4-7-8 ── */}
        {step === 3 && (
          <div className="animate-fadeIn" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(52,211,153,0.1)', border: '1px solid #34D39944', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <Wind size={22} color="#34D399" />
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--white-soft)', textAlign: 'center', marginBottom: '4px' }}>{activeLang.startsWith('en') ? 'STEP 3: VAGAL RESET BREATHING' : 'PASO 3: RESPIRACIÓN VAGAL DE RESETEO'}</h3>
              <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', textAlign: 'center', marginBottom: '20px' }}>
                {activeLang.startsWith('en') ? 'Complete 3 cycles of **4-7-8** decompression breathing to lower your heart rate.' : 'Completa 3 ciclos de la respiración de descompresión **4-7-8** para bajar el pulso.'}
              </p>

              {/* Orbe Vagal Interactivo de Alta Frecuencia (Framer Motion Premium) */}
              <motion.div 
                className="breath-orb"
                animate={{
                  scale: currentPhase === 'inhale' ? 1.35 : currentPhase === 'hold' ? 1.15 : currentPhase === 'exhale' ? 0.7 : 1,
                  boxShadow: orbGlow,
                  backgroundColor: currentPhase === 'inhale' ? 'rgba(56,189,248,0.25)' : currentPhase === 'hold' ? 'rgba(212,168,83,0.2)' : 'rgba(56,189,248,0.08)'
                }}
                transition={{
                  type: "spring",
                  stiffness: 70,
                  damping: 14,
                  mass: 1.1
                }}
                style={{
                  width: '140px', height: '140px',
                  border: '1.5px solid #38BDF8',
                  borderRadius: '50%',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  background: 'radial-gradient(circle, rgba(56,189,248,0.1) 0%, transparent 70%)',
                  marginBottom: '20px',
                  position: 'relative'
                }}
              >
                <span style={{ fontSize: '0.52rem', fontWeight: 900, color: '#38BDF8', letterSpacing: '0.1em' }}>{currentPhase === 'idle' ? 'LISTO' : currentPhase.toUpperCase()}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--white-soft)' }}>
                  {currentPhase === 'idle' ? '0' : timeLeft}
                </span>
              </motion.div>

              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)', marginBottom: '14px' }}>
                {activeLang.startsWith('en') ? 'COMPLETED CYCLES:' : 'CICLOS COMPLETADOS:'} {cycles}/3
              </p>

              {!breathDone ? (
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="btn-ghost" 
                  style={{ padding: '8px 24px', borderRadius: 'var(--radius-md)', fontSize: '0.72rem', color: '#fff', borderColor: '#34D399' }}
                >
                  {isPlaying ? (activeLang.startsWith('en') ? 'PAUSE BREATH' : 'PAUSAR ALIENTO') : (activeLang.startsWith('en') ? 'START BREATHING (4-7-8)' : 'INICIAR RESPIRACIÓN (4-7-8)')}
                </button>
              ) : (
                <div style={{ background: 'rgba(52,211,153,0.06)', borderLeft: '3px solid #34D399', padding: '10px', borderRadius: '6px', width: '100%', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: '#34D399', fontWeight: 700 }}>{activeLang.startsWith('en') ? '✓ Vagal frequency successfully restored.' : '✓ Frecuencia vagal restaurada con éxito.'}</span>
                </div>
              )}

              {/* Revelación YHVH de la Respiración */}
              <div style={{ 
                marginTop: '16px', 
                padding: '12px 14px', 
                background: 'rgba(212,168,83,0.02)', 
                border: '1px solid rgba(212,168,83,0.12)', 
                borderRadius: '10px', 
                fontSize: '0.68rem', 
                lineHeight: 1.45,
                color: 'var(--white-dim)',
                textAlign: 'left',
                width: '100%',
                boxSizing: 'border-box'
              }}>
                <p style={{ margin: '0 0 6px 0', color: 'var(--gold-mid)', fontWeight: 800, textTransform: 'uppercase', fontSize: '0.62rem', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🫁</span> {activeLang.startsWith('en') ? 'YHVH: THE CONSTANT ORATION' : 'YHVH: LA ORACIÓN CONSTANTE'}
                </p>
                <p style={{ margin: 0 }}>
                  {activeLang.startsWith('en') 
                    ? 'The letters YHVH mimic the sound of breathing. Inhaling sounds "Yah"... exhaling sounds "Weh". Your body repeats the name of the Creator 22,000 times a day. Listen to it. Inhale Yah, Exhale Weh.'
                    : 'Las consonantes YHVH imitan el sonido de la respiración. Al inhalar suena "Yah"... al exhalar suena "Weh". Tu cuerpo repite el nombre del Creador unas 22,000 veces al día. Inhala Yah, Exhala Weh.'}
                </p>
              </div>
            </div>

            <button 
              onClick={() => setStep(4)}
              disabled={!breathDone}
              className="btn-gold" 
              style={{ width: '100%', padding: '16px', background: breathDone ? 'var(--gold-mid)' : 'rgba(255,255,255,0.04)', color: breathDone ? '#000' : 'var(--white-dim)', border: 'none', borderRadius: '14px', marginTop: '20px', boxShadow: breathDone ? '0 4px 15px rgba(212,168,83,0.3)' : 'none', cursor: 'pointer' }}
            >
              {activeLang.startsWith('en') ? '💥 SHIELD STREAK & CREATE CONTRACT ⚜️' : '💥 BLINDAR RACHA & CREAR CONTRATO ⚜️'}
            </button>
          </div>
        )}

        {/* ── PASO 4: CONTRATO DE SOBERANÍA ── */}
        {step === 4 && (
          <div className="animate-fadeIn" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(212,168,83,0.1)', border: '1px solid var(--gold-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <span style={{ fontSize: '1.4rem' }}>⚜️</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--white-soft)', textAlign: 'center', marginBottom: '10px' }}>{activeLang.startsWith('en') ? 'STEP 4: SOVEREIGNTY CONTRACT' : 'PASO 4: CONTRATO DE SOBERANÍA'}</h3>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>{activeLang.startsWith('en') ? 'WHAT URGE OR TEMPTATION ARE YOU FACING TODAY?' : '¿A QUÉ IMPULSO O TENTACIÓN TE ENFRENTAS HOY?'}</label>
                <input 
                  type="text" 
                  value={temptation} 
                  onChange={e => setTemptation(e.target.value)} 
                  placeholder={activeLang.startsWith('en') ? "E.g. Giving in to laziness, procrastinating, eating junk food..." : "Ej. Ceder a la pereza, procastinar, comer chatarra..."} 
                  className="input-luxury" 
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} 
                />
              </div>

              <div style={{ 
                fontFamily: 'var(--font-ui)', 
                fontSize: '0.88rem', 
                color: 'var(--white-soft)', 
                lineHeight: 1.55,
                background: 'rgba(212,168,83,0.02)',
                borderLeft: '3px solid var(--gold-mid)',
                padding: '14px',
                borderRadius: '8px',
                marginBottom: '20px'
              }}>
                {VOICE.contract_template(getSovereignName(), temptation || 'este impulso', time, date)}
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--white-dim)', display: 'block', marginBottom: '4px' }}>{activeLang.startsWith('en') ? 'SOVEREIGN SIGNATURE (WRITE YOUR FULL NAME)' : 'FIRMA DEL SOBERANO (ESCRIBE TU NOMBRE COMPLETO)'}</label>
                <input 
                  type="text" 
                  value={signature} 
                  onChange={e => setSignature(e.target.value)} 
                  placeholder={VOICE.ph_contract_signature} 
                  className="input-luxury" 
                  style={{ width: '100%', boxSizing: 'border-box', padding: '8px 12px', borderRadius: '8px', pointerEvents: 'auto', position: 'relative', zIndex: 10 }} 
                />
              </div>
            </div>

            <button 
              onClick={handleSignContract}
              disabled={!signature.trim()}
              className="btn-gold" 
              style={{ width: '100%', padding: '16px', background: signature.trim() ? 'var(--gold-gradient)' : 'rgba(255,255,255,0.04)', color: signature.trim() ? '#000' : 'var(--white-dim)', border: 'none', borderRadius: '14px', marginTop: '20px', cursor: 'pointer', fontWeight: 900 }}
            >
              {activeLang.startsWith('en') ? 'SIGN CONTRACT ⚜️' : 'FIRMAR CONTRATO ⚜️'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE: REGLA DE BUFFETT - REFRAMING DE CRISIS DE 3 COSAS BUENAS
// ─────────────────────────────────────────────────────────────────────────────
function AlquimiaMentalView() {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const storeLang = useRTGStore(state => state.lang);
  const activeLang = storeLang || 'es';
  const [adversity, setAdversity] = useState('');
  const [b1, setB1] = useState('');
  const [b2, setB2] = useState('');
  const [b3, setB3] = useState('');
  const [reframes, setReframes] = useLocalStorage('rtg_buffett_reframes', []);

  const handleTransmute = (e) => {
    e.preventDefault();
    if (!adversity || !b1 || !b2 || !b3) return;

    const newReframe = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      adversity,
      benefits: [b1, b2, b3]
    };

    setReframes([newReframe, ...reframes]);
    setAdversity('');
    setB1('');
    setB2('');
    setB3('');
    alert(VOICE.success_crisis_transmuted);
  };

  const handleDeleteReframe = (id) => {
    if (confirm("¿Eliminar este registro de transmutación?")) {
      setReframes(reframes.filter(r => r.id !== id));
    }
  };

  return (
    <div className="animate-fadeIn">
      {/* Explicación de la Regla de Buffett */}
      <div style={{ background: 'rgba(212,168,83,0.03)', border: '1px solid rgba(212,168,83,0.12)', borderRadius: '14px', padding: '14px', marginBottom: '16px' }}>
        <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--gold-mid)' }}>{activeLang.startsWith('en') ? 'The 3 Good Things Rule (Warren Buffett):' : 'La Regla de las 3 Cosas Buenas (Warren Buffett):'}</strong> {activeLang.startsWith('en') ? 'Faced with any mistake, setback or crisis, Buffett teaches how to transmute the energy by forcing the mind to find exactly 3 concrete golden opportunities or benefits. Mental lead becomes learning gold.' : 'Ante cualquier error, contratiempo o crisis, Buffett enseña a transmutar la energía forzando la mente a encontrar exactamente 3 beneficios u oportunidades de oro concretas. El plomo mental se convierte en oro de aprendizaje.'}
        </p>
      </div>

      {/* Formulario */}
      <form onSubmit={handleTransmute} className="card" style={{ padding: '18px', marginBottom: '20px' }}>
        <p className="label" style={{ color: 'var(--gold-mid)', marginBottom: '14px' }}>{activeLang.startsWith('en') ? 'COGNITIVE REFRACTION CONSOLE' : 'CONSOLA DE REFRACTACIÓN COGNITIVA'}</p>
        
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '0.58rem', fontWeight: 900, color: 'var(--white-dim)', marginBottom: '6px', letterSpacing: '0.05em' }}>{activeLang.startsWith('en') ? '1. DESCRIBE THE ADVERSE EVENT / CRISIS' : '1. DESCRIBE EL SUCESO ADVERSO / CRISIS'}</label>
          <textarea 
            rows={2} 
            value={adversity} 
            onChange={e => setAdversity(e.target.value)} 
            placeholder={activeLang.startsWith('en') ? "E.g. I lost an important client today, I injured my ankle..." : "Ej. Perdí un cliente importante hoy, me lesioné el tobillo..."} 
            className="input-luxury" 
            style={{ fontSize: '0.8rem', resize: 'none', padding: '12px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', marginBottom: '8px', letterSpacing: '0.05em' }}>{activeLang.startsWith('en') ? '2. TRANSMUTE: FIND 3 LESSONS OR BENEFITS' : '2. TRANSMUTA: ENCUENTRA 3 LECCIONES O BENEFICIOS'}</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-mid)' }}>#1</span>
              <input type="text" value={b1} onChange={e => setB1(e.target.value)} placeholder={activeLang.startsWith('en') ? "E.g. It forces me to optimize my processes..." : "Ej. Me obliga a optimizar mis procesos..."} className="input-luxury" style={{ padding: '10px' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-mid)' }}>#2</span>
              <input type="text" value={b2} onChange={e => setB2(e.target.value)} placeholder={activeLang.startsWith('en') ? "E.g. It frees up time to find higher value clients..." : "Ej. Libera tiempo para buscar clientes de más valor..."} className="input-luxury" style={{ padding: '10px' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-mid)' }}>#3</span>
              <input type="text" value={b3} onChange={e => setB3(e.target.value)} placeholder={activeLang.startsWith('en') ? "E.g. I evaluate communication flaws I didn't see..." : "Ej. Evalúo fallas de comunicación que no veía..."} className="input-luxury" style={{ padding: '10px' }} />
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={!adversity || !b1 || !b2 || !b3}
          className="btn-gold" 
          style={{ width: '100%', padding: '14px', background: (adversity && b1 && b2 && b3) ? 'var(--gold-gradient)' : 'rgba(255,255,255,0.04)', color: (adversity && b1 && b2 && b3) ? '#000' : 'var(--white-dim)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}
        >
          {activeLang.startsWith('en') ? 'TRANSMUTE ADVERSITY' : 'TRANSMUTAR ADVERSIDAD'}
        </button>
      </form>

      {/* Historial de transmutaciones */}
      {reframes.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p className="label" style={{ color: 'var(--white-dim)', fontSize: '0.58rem', marginBottom: '4px' }}>{activeLang.startsWith('en') ? 'RESILIENCE LIBRARY (TRANSMUTED CRISES)' : 'BIBLIOTECA DE RESILIENCIA (CRISIS TRANSMUTADAS)'}</p>
          {reframes.map(r => (
            <div key={r.id} className="card" style={{ padding: '16px', background: 'rgba(212,168,83,0.02)', borderColor: 'rgba(212,168,83,0.15)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div>
                  <span style={{ fontSize: '0.52rem', fontWeight: 900, color: 'var(--red-alert)', background: 'rgba(251,113,133,0.08)', padding: '2px 8px', borderRadius: '4px' }}>{activeLang.startsWith('en') ? 'CRISIS' : 'CRISIS'}</span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--white-soft)', fontWeight: 700, marginTop: '4px', lineHeight: 1.4 }}>"{r.adversity}"</p>
                </div>
                <button onClick={() => handleDeleteReframe(r.id)} style={{ background: 'none', border: 'none', color: 'var(--white-dim)', cursor: 'pointer' }}>
                  <X size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '8px', borderTop: '1px solid var(--black-border)', marginTop: '8px' }}>
                <span style={{ fontSize: '0.52rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.05em' }}>{activeLang.startsWith('en') ? 'THE 3 TRANSMUTED BENEFITS' : 'LOS 3 BENEFICIOS TRANSMUTADOS'}</span>
                {(r.benefits || []).map((b, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--gold-mid)', width: '12px' }}>{idx + 1}</span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', lineHeight: 1.3 }}>{b}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── VISTA PRINCIPAL: CÁMARA DE ALQUIMIA UNIFICADA ─────────────────────────────
function CamaraAlquimiaView({ lang, hideHeader = false }) {
  const activeLang = lang || 'es';
  const txt = t(activeLang, 'alquimia');
  const MOTORES_TECNICAS = React.useMemo(() => getMotoresTecnicas(lang), [lang]);
  const addBreathHold = useRTGStore(state => state.addBreathHold);
  const breathHoldLog = useRTGStore(state => state.breathHoldLog) || [];
  const [showInfo, setShowInfo] = useState(false);
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  // --- Estados de Carga ---
  const [activeTech, setActiveTech] = useState(null); // Técnica activa en el reproductor
  const [launchedFromTriada, setLaunchedFromTriada] = useState(false);
  const [selectedMudraPreview, setSelectedMudraPreview] = useState(null);
  const [showDeepDive, setShowDeepDive] = useState(false);
  const [showTips, setShowTips] = useState(false);

  const getMudraPoseUrl = (id) => {
    if (id === 'muladhara') return '/chakras/1.webp';
    if (id === 'svadhisthana') return '/chakras/2.webp';
    if (id === 'manipura') return '/chakras/3.webp';
    if (id === 'anahata') return '/chakras/4.webp';
    if (id === 'vishuddha') return '/chakras/5.webp';
    if (id === 'ajna') return '/chakras/6.webp';
    if (id === 'sahasrara') return '/chakras/7.webp';
    return '/logo_pwa_ofc.webp';
  };

  // --- Estados del Reproductor ---
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('idle'); // 'idle', 'inhale', 'hold', 'exhale', 'holdEmpty', 'apnea', 'recovery', 'isometric'
  const [cycleCount, setCycleCount] = useState(0);
  const [phaseTimeLeft, setPhaseTimeLeft] = useState(0); // para las cuentas regresivas
  const [apneaTime, setApneaTime] = useState(0); // cronómetro apnea al vacío
  const [breathCount, setBreathCount] = useState(0); // contador de respiraciones rápidas (fuelle/kundalini)
  const [sessionTime, setSessionTime] = useState(0); // tiempo total de la sesión guiada
  const [isDone, setIsDone] = useState(false); // sesión finalizada con éxito

  // --- Estado del Escudo Acústico (Ruido Marrón + Binaural + Guía Ojos Cerrados) ---
  const [acousticShield, setAcousticShield] = useState(true);

  // --- Estados de Secciones Desplegables ---
  const [openSection, setOpenSection] = useState(null); // 'soberania_transmutacion', 'respiracion', 'triada', 'mental', 'mudras'
  const [subTabSoberania, setSubTabSoberania] = useState('deseo'); // 'deseo', 'contratos'
  const [subTabRespiracion, setSubTabRespiracion] = useState('oraculo'); // 'oraculo', 'motores'

  // --- Estados Especiales de la Tríada ---
  const [triadaPaso, setTriadaPaso] = useState(0);
  const [triadaEstado, setTriadaEstado] = useState({ claro: null, bloqueo: '', comprTot: 0, ciclos: 0 });
  const [isomActive, setIsomActive] = useState(false);
  const [isomSesion, setIsomSesion] = useState(0);

  // --- Estados Especiales del Oráculo ---
  const [oraclePaso, setOraclePaso] = useState(0);
  const [oracleRuta, setOracleRuta] = useState(null);
  const [oracleAnimando, setOracleAnimando] = useState(false);

  // --- Estado del Modal de Emergencia ---
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  // --- Estado del Zoom de Mudras ---
  const [isMudraZoomOpen, setIsMudraZoomOpen] = useState(false);
  const [mudraZoomScale, setMudraZoomScale] = useState(1);

  // --- Referencias de Timers ---
  const timerRef = useRef(null);
  const clockRef = useRef(null);
  const triadaIsomRef = useRef(null);

  const launchPlayerShield = (tech) => {
    const SOLFEGGIO_MAP = {
      muladhara: 396,
      svadhisthana: 417,
      manipura: 528,
      anahata: 639,
      vishuddha: 741,
      ajna: 852,
      sahasrara: 963
    };
    const isEnergizing = ['fuego_01', 'fuego_02', 'roca_01', 'prana_surya'].includes(tech?.id);
    const baseFreq = tech?.id === 'medula_01'
      ? 174
      : SOLFEGGIO_MAP[tech?.id] || (isEnergizing ? 200 : 160);
    startAcousticShield({
      baseFreq,
      beatFreq: isEnergizing ? 12 : 6,
      brownNoise: true,
      binauralVolume: 0.035,
      noiseVolume: 0.014
    });
  };

  // Limpieza de intervalos y audio al desmontar
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearInterval(clockRef.current);
      clearInterval(triadaIsomRef.current);
      stopAcousticShield();
    };
  }, []);

  // Sincronización de Escudo Acústico + WakeLock durante práctica activa
  useEffect(() => {
    if (isPlaying && activeTech && acousticShield && !isDone) {
      launchPlayerShield(activeTech);
    } else {
      stopAcousticShield();
    }
  }, [isPlaying, activeTech, acousticShield, isDone]);

  // Señal sonora al cambiar de fase (modo ojos cerrados)
  useEffect(() => {
    if (isPlaying && activeTech && acousticShield && currentPhase !== 'idle') {
      playBreathPhaseCue(currentPhase, true);
    }
  }, [currentPhase, isPlaying, acousticShield]);

  // Calcular la racha actual para el Botón de Emergencia
  const history = readHistory();
  const streak = calcStreak(history);

  // --- MOTOR CENTRAL DE RESPIRACIÓN (STATE MACHINE) ---
  useEffect(() => {
    if (!isPlaying || !activeTech) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const spec = activeTech.specialType;

    // 1. MODOS FUELLE Y KUNDALINI (30 respiraciones rápidas)
    if (spec === 'fuelle' || spec === 'kundalini') {
      if (currentPhase === 'idle') {
        setCurrentPhase('inhale');
        setBreathCount(1);
      }

      timerRef.current = setInterval(() => {
        setCurrentPhase(prev => {
          if (prev === 'inhale') {
            return 'exhale';
          } else {
            // Se completó una exhalación
            setBreathCount(c => {
              if (c >= 30) {
                clearInterval(timerRef.current);
                if (spec === 'kundalini') {
                  setCurrentPhase('apnea');
                  setApneaTime(0);
                } else {
                  // Fuelle a presión termina en la 30
                  setIsPlaying(false);
                  setIsDone(true);
                  setCurrentPhase('idle');
                }
                return 30;
              }
              return c + 1;
            });
            return 'inhale';
          }
        });
      }, 800); // 800ms por fase (1.6s por ciclo completo)

    // 2. RETENCIÓN EN VACÍO (Apnea en Kundalini)
    } else if (currentPhase === 'apnea') {
      timerRef.current = setInterval(() => {
        setApneaTime(t => t + 1);
      }, 1000);

    // 3. RECUPERACIÓN (Inhalación profunda final en Kundalini)
    } else if (currentPhase === 'recovery') {
      timerRef.current = setInterval(() => {
        setPhaseTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            setIsPlaying(false);
            setIsDone(true);
            // Si viene de la tríada, incrementamos automáticamente los ciclos de la tríada
            if (launchedFromTriada) {
              setTriadaEstado(prev => ({ ...prev, ciclos: prev.ciclos + 1 }));
            }
            setCurrentPhase('idle');
            return 0;
          }
          return t - 1;
        });
      }, 1000);

    // 4. MODO RÁFAGA DOBLE (Sigh del viento)
    } else if (spec === 'sigh') {
      if (currentPhase === 'idle') {
        setCurrentPhase('inhale1');
        setPhaseTimeLeft(1);
      }

      timerRef.current = setInterval(() => {
        setPhaseTimeLeft(t => {
          if (t <= 1) {
            let nextPhase = 'inhale1';
            let nextTime = 1;

            if (currentPhase === 'inhale1') {
              nextPhase = 'inhale2';
              nextTime = 1;
            } else if (currentPhase === 'inhale2') {
              nextPhase = 'exhale';
              nextTime = 4; // Exhalación larga
            } else if (currentPhase === 'exhale') {
              nextPhase = 'inhale1';
              nextTime = 1;
              setCycleCount(c => c + 1);
            }

            setCurrentPhase(nextPhase);
            return nextTime;
          }
          return t - 1;
        });
      }, 1000);

    // 5. MODO ARMADURA CINÉTICA (Isometría Roca)
    } else if (spec === 'isometric') {
      if (currentPhase === 'idle') {
        setCurrentPhase('isometric');
        setPhaseTimeLeft(10);
      }

      timerRef.current = setInterval(() => {
        setPhaseTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            setIsPlaying(false);
            setIsDone(true);
            setCurrentPhase('idle');
            return 0;
          }
          return t - 1;
        });
      }, 1000);

    // 6. TIEMPOS ESTÁNDAR / CAJAS (Box breathing, 4-7-8, Mudras)
    } else {
      const bp = activeTech.timing || {
        inhale: activeTech.breathPattern.inhale,
        hold: activeTech.breathPattern.hold,
        exhale: activeTech.breathPattern.exhale,
        holdEmpty: activeTech.breathPattern.holdEmpty
      };

      if (currentPhase === 'idle') {
        setCurrentPhase('inhale');
        setPhaseTimeLeft(bp.inhale);
      }

      timerRef.current = setInterval(() => {
        setPhaseTimeLeft(t => {
          if (t <= 1) {
            let nextPhase = 'inhale';
            let nextTime = bp.inhale;

            if (currentPhase === 'inhale') {
              if (bp.hold > 0) {
                nextPhase = 'hold';
                nextTime = bp.hold;
              } else {
                nextPhase = 'exhale';
                nextTime = bp.exhale;
              }
            } else if (currentPhase === 'hold') {
              nextPhase = 'exhale';
              nextTime = bp.exhale;
            } else if (currentPhase === 'exhale') {
              if (bp.holdEmpty > 0) {
                nextPhase = 'holdEmpty';
                nextTime = bp.holdEmpty;
              } else {
                nextPhase = 'inhale';
                nextTime = bp.inhale;
                setCycleCount(c => c + 1);
              }
            } else if (currentPhase === 'holdEmpty') {
              nextPhase = 'inhale';
              nextTime = bp.inhale;
              setCycleCount(c => c + 1);
            }

            setCurrentPhase(nextPhase);
            return nextTime;
          }
          return t - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, activeTech, currentPhase, launchedFromTriada]);

  // --- SEGUIMIENTO DE RELOJ GLOBAL DE LA SESIÓN ---
  useEffect(() => {
    if (isPlaying) {
      clockRef.current = setInterval(() => {
        setSessionTime(t => t + 1);
      }, 1000);
    } else {
      clearInterval(clockRef.current);
    }
    return () => clearInterval(clockRef.current);
  }, [isPlaying]);

  // --- CARGAR TÉCNICA EN EL REPRODUCTOR ---
  const loadTechnique = (tech, fromTriada = false) => {
    // Parar timers previos
    clearInterval(timerRef.current);
    clearInterval(clockRef.current);

    // Si es un mudra, mapear sus propiedades
    if (tech.breathPattern && !tech.timing) {
      tech.timing = {
        inhale: tech.breathPattern.inhale,
        hold: tech.breathPattern.hold,
        exhale: tech.breathPattern.exhale,
        holdEmpty: tech.breathPattern.holdEmpty
      };
    }

    setActiveTech(tech);
    setLaunchedFromTriada(fromTriada);
    setIsPlaying(false);
    setCurrentPhase('idle');
    setCycleCount(0);
    setPhaseTimeLeft(0);
    setApneaTime(0);
    setBreathCount(0);
    setSessionTime(0);
    setIsDone(false);
  };

  // --- CONTROLES DEL REPRODUCTOR ---
  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentPhase('idle');
    setCycleCount(0);
    setPhaseTimeLeft(0);
    setApneaTime(0);
    setBreathCount(0);
    setSessionTime(0);
    setIsDone(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const unloadTechnique = () => {
    handleReset();
    setActiveTech(null);
    setLaunchedFromTriada(false);
    setOraclePaso(0);
    setOracleRuta(null);
  };

  const triggerApneaRecovery = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    addBreathHold(apneaTime);
    setCurrentPhase('recovery');
    setPhaseTimeLeft(15); // 15 segundos de retención recuperadora
  };

  // --- MÉTODOS AUXILIARES DE RENDERIZADO DEL ORBE ---
  const getOrbAnimations = () => {
    if (!activeTech || currentPhase === 'idle') {
      return { 
        orbScale: 'scale(1)', 
        orbGlow: '0 0 35px rgba(212,168,83,0.1)', 
        phaseLabel: 'LISTO',
        transitionSpeed: '1.2s ease-in-out'
      };
    }

    const color = activeTech.color || 'var(--gold-mid)';
    const glow = activeTech.glowColor || 'rgba(212,168,83,0.3)';
    const isFast = activeTech.specialType === 'fuelle' || activeTech.specialType === 'kundalini';
    const transitionSpeed = isFast ? '0.75s ease-in-out' : '1.2s ease-in-out';

    let orbScale = 'scale(1)';
    let orbGlow = `0 0 30px ${glow}`;
    let phaseLabel = '';

    switch (currentPhase) {
      case 'inhale':
        orbScale = 'scale(1.35)';
        orbGlow = `0 0 55px ${color}, inset 0 0 25px ${color}88`;
        phaseLabel = 'INHALA';
        break;
      case 'inhale1':
        orbScale = 'scale(1.15)';
        orbGlow = `0 0 45px ${color}, inset 0 0 20px ${color}66`;
        phaseLabel = 'INHALA (70%)';
        break;
      case 'inhale2':
        orbScale = 'scale(1.38)';
        orbGlow = `0 0 65px ${color}, inset 0 0 30px ${color}`;
        phaseLabel = 'LLENA (30%)';
        break;
      case 'hold':
        orbScale = 'scale(1.15)';
        orbGlow = `0 0 45px ${color}, inset 0 0 22px ${color}77`;
        phaseLabel = 'RETIENE';
        break;
      case 'exhale':
        orbScale = 'scale(0.7)';
        orbGlow = `0 0 22px ${color}44, inset 0 0 10px ${color}22`;
        phaseLabel = 'EXHALA';
        break;
      case 'holdEmpty':
        orbScale = 'scale(0.85)';
        orbGlow = `0 0 15px ${color}22`;
        phaseLabel = 'VACÍO';
        break;
      case 'apnea':
        orbScale = 'scale(0.6)';
        orbGlow = '0 0 12px rgba(239,68,68,0.2), inset 0 0 6px rgba(239,68,68,0.1)';
        phaseLabel = 'APNEA EN VACÍO';
        break;
      case 'recovery':
        orbScale = 'scale(1.3)';
        orbGlow = `0 0 60px ${color}, inset 0 0 30px ${color}`;
        phaseLabel = 'MANTÉN EN ALTO';
        break;
      case 'isometric':
        orbScale = 'scale(1.12)';
        orbGlow = `0 0 50px ${color}, inset 0 0 25px ${color}`;
        phaseLabel = 'BLOQUEA & PRESIONA';
        break;
      default:
        break;
    }

    return { orbScale, orbGlow, phaseLabel, transitionSpeed };
  };

  const { orbScale, orbGlow, phaseLabel, transitionSpeed } = getOrbAnimations();

  // Formateador de tiempo mm:ss
  const fmtTime = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  // --- LÓGICA DE SUB-SECCIÓN ORÁCULO DE ESTADO ---
  const handleOracleElegir = (opcion) => {
    setOracleAnimando(true);
    setTimeout(() => {
      if (oraclePaso === 0) {
        setOracleRuta(opcion.ruta);
        setOraclePaso(1);
      } else {
        const found = MOTORES_TECNICAS.find(p => p.id === opcion.resultado);
        loadTechnique(found);
        setOraclePaso(2);
      }
      setOracleAnimando(false);
    }, 200);
  };

  const handleOracleReset = () => {
    setOraclePaso(0);
    setOracleRuta(null);
  };

  const ARBOL = getArbol(lang);
  const oraclePreguntaActual = oraclePaso === 0 ? ARBOL.pregunta1 : oracleRuta === 'A' ? ARBOL.rutaA : ARBOL.rutaB;

  // --- LÓGICA DE SUB-SECCIÓN LA TRÍADA BIOENERGÉTICA ---
  const toggleTriadaIsom = () => {
    if (isomActive) {
      clearInterval(triadaIsomRef.current);
      setIsomActive(false);
      setTriadaEstado(prev => ({ ...prev, comprTot: prev.comprTot + isomSesion }));
      setIsomSesion(0);
    } else {
      setIsomActive(true);
      triadaIsomRef.current = setInterval(() => {
        setIsomSesion(prev => prev + 1);
      }, 1000);
    }
  };

  const handleTriadaReset = () => {
    clearInterval(triadaIsomRef.current);
    setTriadaPaso(0);
    setTriadaEstado({ claro: null, bloqueo: '', comprTot: 0, ciclos: 0 });
    setIsomActive(false);
    setIsomSesion(0);
  };

  const triadaCompleta = triadaEstado.claro === true && triadaEstado.comprTot > 0 && triadaEstado.ciclos > 0;

  const TRIADA_PASOS_INFO = [
    { num: 1, titulo: 'Diagnóstico del Sistema', desc: 'Reconocer rigidez o fluidez en el organismo.', color: '#60A5FA' },
    { num: 2, titulo: 'Generación Isométrica', desc: 'Compresión pelviana para acumular poder en el centro.', color: '#D4A853' },
    { num: 3, titulo: 'Transmutación Espinal', desc: 'Respiración de fuego para elevar el poder acumulado.', color: '#34D399' },
  ];

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER INTERFAZ: 1. REPRODUCTOR ACTIVO (PANTALLA COMPLETA ENFOQUE)
  // ─────────────────────────────────────────────────────────────────────────────
  if (activeTech) {
    const isFast = activeTech.specialType === 'fuelle' || activeTech.specialType === 'kundalini';
    const totalCycleTime = activeTech.timing ? (activeTech.timing.inhale + (activeTech.timing.hold || 0) + activeTech.timing.exhale + (activeTech.timing.holdEmpty || 0)) : 0;

    return (
      <div className="animate-fadeUp" style={{ padding: '0 20px 20px' }}>
        {/* Cabecera de Retorno */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <button 
            onClick={unloadTechnique} 
            className="btn-ghost" 
            style={{ padding: '8px 18px', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '12px' }}
          >
            ← Salir al Panel
          </button>
          
          {launchedFromTriada && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(52,211,153,0.1)', border: '1px solid #34D39933', borderRadius: '99px', padding: '4px 12px' }}>
              <span className="streak-flame" style={{ fontSize: '0.8rem' }}>🔥</span>
              <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#34D399', letterSpacing: '0.05em' }}>TRÍADA ACTIVA</span>
            </div>
          )}
        </div>

        {/* ─── PANTALLA ÉXITO (PRÁCTICA COMPLETADA) ─── */}
        {isDone ? (
          <div className="animate-scaleIn" style={{ textAlign: 'center', background: 'var(--black-card)', border: `1px solid rgba(212,168,83,0.25)`, borderRadius: '20px', padding: '32px 24px', boxShadow: `0 10px 40px ${activeTech.glowColor || 'rgba(0,0,0,0.5)'}` }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: `${activeTech.color}15`, border: `2px solid ${activeTech.color}`, margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={36} color={activeTech.color} />
            </div>
            
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: activeTech.color, letterSpacing: '0.05em', marginBottom: '6px' }}>ALQUIMIA REALIZADA</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--white-soft)', fontWeight: 600, marginBottom: '2px' }}>
              {activeTech.name} {activeTech.emoji || ''}
            </p>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '20px' }}>
              {isFast ? `30 respiraciones explosivas realizadas` : `${cycleCount} ciclos completos realizados`} en {fmtTime(sessionTime)}
            </p>

            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '16px', marginBottom: '24px', textAlign: 'left' }}>
              <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '6px' }}>ESTADO ALCANZADO</p>
              <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, fontStyle: 'italic' }}>
                "{activeTech.purpose}". El sistema nervioso central ha sido calibrado y reseteado a frecuencia de alto rendimiento.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleReset} className="btn-gold" style={{ flex: 1, padding: '14px', borderRadius: '12px' }}>
                Volver a Empezar
              </button>
              <button onClick={unloadTechnique} className="btn-ghost" style={{ flex: 1, padding: '14px', borderRadius: '12px' }}>
                Cerrar Sesión
              </button>
            </div>
          </div>
        ) : (
          /* ─── EN REPRODUCCIÓN GUIADA ACTIVA ─── */
          <div className="card-glow" style={{ background: 'var(--black-rich)', border: '1px solid var(--black-border)', borderRadius: '24px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            
            {/* Cabecera Técnica */}
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <p style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.15em', color: activeTech.color, textTransform: 'uppercase', marginBottom: '4px' }}>
                {activeTech.rama || `NIVEL ${activeTech.level} — ${activeTech.element || 'CHAKRA'}`}
              </p>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--white-soft)', letterSpacing: '0.02em', marginBottom: '2px' }}>
                {activeTech.name} {activeTech.emoji || activeTech.icon}
              </h3>
              <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', marginBottom: '12px' }}>
                {activeTech.subtitle || activeTech.purpose}
              </p>

              {/* Toggle Escudo Acústico (Ruido Marrón + Binaural + Guía Ojos Cerrados) */}
              <button
                type="button"
                onClick={() => setAcousticShield(prev => !prev)}
                style={{
                  background: acousticShield ? `${activeTech.color}15` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${acousticShield ? `${activeTech.color}55` : 'var(--black-border)'}`,
                  color: acousticShield ? activeTech.color : 'var(--white-dim)',
                  borderRadius: '999px',
                  padding: '6px 14px',
                  fontSize: '0.58rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s'
                }}
              >
                <span>{acousticShield ? '🎧' : '🔇'}</span>
                <span>
                  {acousticShield
                    ? (activeLang.startsWith('en') ? 'ACOUSTIC SHIELD: ON (Brown Noise + Binaural + Audio Cues)' : 'ESCUDO ACÚSTICO: ACTIVO (Ruido Marrón + Binaural + Ojos Cerrados)')
                    : (activeLang.startsWith('en') ? 'ACOUSTIC SHIELD: OFF' : 'ESCUDO ACÚSTICO: APAGADO')}
                </span>
              </button>
            </div>

            {/* ORBE CENTRAL ANIMADO (Framer Motion Elastic Premium) */}
            <motion.div 
              className="breath-orb" 
              animate={{
                scale: currentPhase === 'inhale' ? 1.35 : 
                       currentPhase === 'inhale1' ? 1.15 : 
                       currentPhase === 'inhale2' ? 1.38 : 
                       currentPhase === 'hold' ? 1.15 : 
                       currentPhase === 'exhale' ? 0.7 : 
                       currentPhase === 'holdEmpty' ? 0.85 : 
                       currentPhase === 'apnea' ? 0.6 : 
                       currentPhase === 'recovery' ? 1.3 : 
                       currentPhase === 'isometric' ? 1.12 : 1,
                boxShadow: orbGlow,
                backgroundColor: currentPhase === 'inhale' ? `${activeTech.color}33` : 
                                 currentPhase === 'hold' ? `${activeTech.color}25` : 
                                 currentPhase === 'exhale' ? `${activeTech.color}08` : `${activeTech.color}18`
              }}
              transition={{
                type: "spring",
                stiffness: isFast ? 140 : 65,
                damping: isFast ? 18 : 12,
                mass: 1
              }}
              style={{
                width: '190px', 
                height: '190px', 
                margin: '10px auto 30px',
                border: '1.5px solid transparent',
                borderRadius: '50%',
                background: `radial-gradient(circle, ${activeTech.color}18 0%, transparent 75%)`,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'default'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', padding: '20px' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.15em', color: activeTech.color, marginBottom: '6px', minHeight: '14px', textAlign: 'center' }}>
                  {phaseLabel}
                </span>

                {/* Mostrador según fase */}
                {currentPhase === 'apnea' ? (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 700, color: '#EF4444' }}>
                    {fmtTime(apneaTime)}
                  </span>
                ) : isFast && currentPhase !== 'recovery' && currentPhase !== 'idle' ? (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2.8rem', fontWeight: 700, color: 'var(--white-soft)' }}>
                    {breathCount}
                  </span>
                ) : activeTech.mantra && (currentPhase === 'inhale' || currentPhase === 'hold' || currentPhase === 'exhale') ? (
                  <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--white-soft)', letterSpacing: '0.1em' }}>
                    {activeTech.mantra}
                  </span>
                ) : (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', fontWeight: 700, color: 'var(--white-soft)' }}>
                    {currentPhase === 'idle' ? '0' : phaseTimeLeft}
                  </span>
                )}
              </div>
            </motion.div>

            {/* Guía Anatómica Dinámica por Ciclo para Respiración Ósea (Gu Sui Xi) */}
            {activeTech.id === 'medula_01' && (
              <div style={{
                width: '100%',
                background: 'rgba(243,217,164,0.06)',
                border: '1px solid rgba(243,217,164,0.28)',
                borderRadius: '12px',
                padding: '10px 14px',
                marginBottom: '18px',
                textAlign: 'center'
              }}>
                <p style={{ fontSize: '0.52rem', fontWeight: 900, color: '#F3D9A4', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 4px 0' }}>
                  {activeLang.startsWith('en') ? 'QI FOLLOWS YI — CURRENT SKELETAL FOCUS' : 'EL QI SIGUE AL YI — FOCO ÓSEO ACTUAL'}
                </p>
                <p style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--white-soft)', margin: 0, lineHeight: 1.4 }}>
                  {(() => {
                    const zonesEs = [
                      '🦴 Fase 1/5: Dedos y Huesos de las Manos (índice izquierdo → mano derecha)',
                      '🦴 Fase 2/5: Dedos de los Pies, Tobillos, Piernas, Caderas y Pelvis',
                      '🦴 Fase 3/5: Columna Vertebral (del coxis a la coronilla, vértebra por vértebra)',
                      '🦴 Fase 4/5: Cráneo, Mandíbula y Costillas irradiando calor',
                      '🦴 Fase 5/5: Esqueleto Completo como Esponja Luminosa nutriendo la Médula'
                    ];
                    const zonesEn = [
                      '🦴 Phase 1/5: Fingers & Hand Bones (left index → right hand)',
                      '🦴 Phase 2/5: Toes, Feet, Ankles, Legs, Hips & Pelvis',
                      '🦴 Phase 3/5: Spine (tailbone to crown, vertebra by vertebra)',
                      '🦴 Phase 4/5: Skull, Jaw & Ribs radiating warm vitality',
                      '🦴 Phase 5/5: Full Skeleton as a Luminous Sponge nourishing Marrow'
                    ];
                    const list = activeLang.startsWith('en') ? zonesEn : zonesEs;
                    return list[Math.min(cycleCount, list.length - 1)];
                  })()}
                </p>
              </div>
            )}

            {/* Cronómetro acumulado de sesión */}
            <div style={{ display: 'flex', gap: '30px', justifyContent: 'center', marginBottom: '24px' }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', letterSpacing: '0.1em', marginBottom: '3px' }}>TIEMPO SESIÓN</p>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--white-soft)' }}>
                  {fmtTime(sessionTime)}
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', letterSpacing: '0.1em', marginBottom: '3px' }}>CICLOS</p>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', fontWeight: 700, color: activeTech.color }}>
                  {isFast ? `${breathCount}/30` : cycleCount}
                </span>
              </div>
            </div>

            {/* BOTÓN APNEA DISPARADOR (KUNDALINI APNEA VIEW) */}
            {currentPhase === 'apnea' && (
              <div style={{ width: '100%', marginBottom: '20px' }}>
                <button 
                  onClick={triggerApneaRecovery} 
                  className="btn-gold" 
                  style={{ 
                    width: '100%', 
                    padding: '16px', 
                    borderRadius: '14px', 
                    background: activeTech.color,
                    boxShadow: `0 0 25px ${activeTech.color}44`,
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '10px' 
                  }}
                >
                  <Zap size={18} /> INHALAR & TRANSMUTAR (15s)
                </button>
              </div>
            )}

            {/* Controles de Acción Principal */}
            {currentPhase !== 'apnea' && currentPhase !== 'recovery' && (
              <div style={{ display: 'flex', gap: '12px', width: '100%', marginBottom: '20px' }}>
                <button 
                  onClick={handlePlayPause} 
                  style={{ 
                    flex: 2, 
                    padding: '16px', 
                    background: isPlaying ? 'rgba(255,255,255,0.04)' : activeTech.color, 
                    color: isPlaying ? '#fff' : '#000', 
                    border: isPlaying ? '1px solid var(--black-border)' : 'none',
                    borderRadius: '14px', 
                    fontWeight: 700, 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '8px',
                    transition: 'all 0.25s'
                  }}
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                  {isPlaying ? 'PAUSAR' : 'INICIAR PRÁCTICA'}
                </button>
                <button 
                  onClick={handleReset} 
                  className="btn-ghost" 
                  style={{ flex: 1, padding: '16px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            )}

            {/* Panel de Tiempos (Box Grid) */}
            {activeTech.timing && (
              <div style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
                  <Timer size={13} color="var(--gold-mid)" />
                  <span style={{ fontSize: '0.58rem', fontWeight: 700, color: 'var(--gold-mid)', letterSpacing: '0.12em' }}>CONFIGURACIÓN DEL MOTOR DE TIEMPO</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                  {[
                    { l: 'INHALA', v: activeTech.timing.inhale + 's', active: currentPhase === 'inhale' || currentPhase === 'inhale1' || currentPhase === 'inhale2' },
                    { l: 'RETIENE', v: (activeTech.timing.hold || 0) + 's', active: currentPhase === 'hold', hidden: (activeTech.timing.hold || 0) === 0 },
                    { l: 'EXHALA', v: activeTech.timing.exhale + 's', active: currentPhase === 'exhale' },
                    { l: 'VACÍO', v: (activeTech.timing.holdEmpty || 0) + 's', active: currentPhase === 'holdEmpty', hidden: (activeTech.timing.holdEmpty || 0) === 0 }
                  ].map((p, idx) => !p.hidden && (
                    <div 
                      key={idx} 
                      style={{ 
                        textAlign: 'center', 
                        padding: '8px 4px', 
                        borderRadius: '8px', 
                        background: p.active ? `${activeTech.color}15` : 'rgba(255,255,255,0.01)', 
                        border: `1.5px solid ${p.active ? activeTech.color : 'transparent'}`,
                        transition: 'all 0.3s'
                      }}
                    >
                      <p style={{ fontSize: '0.45rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '3px' }}>{p.l}</p>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: p.active ? activeTech.color : 'var(--white-soft)' }}>{p.v}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Panel de Guía de Técnica & Pasos */}
            <div style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '14px', padding: '16px', textAlign: 'left' }}>
              
              {activeTech.handPosition ? (
                // Guía específica de Mudra
                <>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <Hand size={14} color={activeTech.color} />
                      <span style={{ fontSize: '0.62rem', fontWeight: 700, color: activeTech.color, letterSpacing: '0.1em' }}>MUDRA: ANCLAJE FÍSICO</span>
                    </div>
                    <button 
                      onClick={() => { setIsMudraZoomOpen(true); setMudraZoomScale(1.2); }}
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '3px 8px', fontSize: '0.52rem', color: '#fff', cursor: 'pointer', fontWeight: 700 }}
                    >
                      🔍 GUÍA DE POSES
                    </button>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '12px' }}>
                    {activeTech.handPosition}
                  </p>
                  <div style={{ display: 'flex', gap: '12px', paddingTop: '10px', borderTop: '1px solid var(--black-border)' }}>
                    <div>
                      <p style={{ fontSize: '0.48rem', color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '2px' }}>PUNTO DE CONCENTRACIÓN</p>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff' }}>{activeTech.bodyZone}</span>
                    </div>
                    <div>
                      <p style={{ fontSize: '0.48rem', color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '2px' }}>MANTRA DE RESONANCIA</p>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: activeTech.color }}>{activeTech.mantra}</span>
                    </div>
                  </div>
                </>
              ) : (
                // Guía técnica normal
                <>
                  {activeTech.fundamento && (
                    <div style={{
                      background: `${activeTech.color}10`,
                      border: `1px solid ${activeTech.color}33`,
                      borderRadius: '10px',
                      padding: '10px 12px',
                      marginBottom: '12px'
                    }}>
                      <p style={{ fontSize: '0.58rem', fontWeight: 800, color: activeTech.color, letterSpacing: '0.08em', textTransform: 'uppercase', margin: '0 0 4px 0' }}>
                        🧠 {activeLang.startsWith('en') ? 'SOMATIC PRINCIPLE' : 'FUNDAMENTO SOMÁTICO'}
                      </p>
                      <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: 0 }}>
                        {activeTech.fundamento}
                      </p>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
                    <Info size={14} color={activeTech.color} />
                    <span style={{ fontSize: '0.62rem', fontWeight: 700, color: activeTech.color, letterSpacing: '0.1em' }}>
                      {activeLang.startsWith('en') ? 'EXECUTION STEPS' : 'INSTRUCCIONES DE EJECUCIÓN'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {(activeTech.steps || []).map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                        <span style={{ width: '18px', height: '18px', borderRadius: '50%', background: `${activeTech.color}15`, border: `1px solid ${activeTech.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', fontWeight: 700, color: activeTech.color, flexShrink: 0, marginTop: '2px' }}>
                          {idx + 1}
                        </span>
                        <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>{step}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER INTERFAZ: 2. PANEL SELECTOR DE TÉCNICAS (DASHBOARD)
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="animate-fadeUp" style={{ padding: '0 20px 20px' }}>
      
      {/* Cabecera Unificada */}
      {!hideHeader && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '18px', gap: '4px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', textAlign: 'center', margin: 0, fontWeight: 800, cursor: 'pointer' }}
            title={activeLang.startsWith('en') ? 'Click for info' : 'Clic para info'}
          >
            {activeLang.startsWith('en') ? 'Alchemy 🔮' : 'Alquimia 🔮'}
          </h3>
          <p className="label" style={{ color: 'var(--white-dim)', textAlign: 'center', margin: 0 }}>Cámara de Bioenergética</p>
        </div>
      )}

      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
            background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: 'var(--black-card)', border: '1.5px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '20px', maxWidth: '340px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '10px'
          }}>
            <div style={{ fontSize: '2.2rem', marginBottom: '2px' }}>🔮</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.05rem', fontWeight: 800 }}>
              {activeLang.startsWith('en') ? 'Alchemy' : 'Alquimia'}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {activeLang.startsWith('en') 
                ? 'Somatic energy control, breathwork, and emotional transmutation.' 
                : 'Control de energía somática, respiración y transmutación de emociones.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{activeLang.startsWith('en') ? 'Sovereignty & Transmutation:' : 'Soberanía y Transmutación:'}</strong> {activeLang.startsWith('en') ? 'Convert base emotions into willpower and sign sovereign focus contracts.' : 'Transmuta deseos descontrolados y firma pactos solemnes de enfoque.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{activeLang.startsWith('en') ? 'Bioenergetic Triad:' : 'Tríada Bioenergética:'}</strong> {activeLang.startsWith('en') ? 'Wim Hof hyperoxygenation, Stoic calibration, and emergency grounding.' : 'Oxigenación Wim Hof, calibración estoica y protocolos vagales de emergencia.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{activeLang.startsWith('en') ? 'Mudra Code:' : 'Códice de Mudras:'}</strong> {activeLang.startsWith('en') ? 'Energetic hand positions connected to specific brain activation regions.' : 'Gestos energéticos con las manos conectados a zonas específicas de estimulación neural.'}</p>
            </div>
            <button 
              onClick={() => setShowInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '10px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              {activeLang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* ── SECCIÓN 1: SOBERANÍA Y TRANSMUTACIÓN (CONTRATOS & DESEOS) ── */}
      <div style={{ marginBottom: '12px', background: 'var(--black-card)', border: '1px solid rgba(212,168,83,0.3)', borderRadius: '16px', overflow: 'hidden' }}>
        <button 
          onClick={() => setOpenSection(openSection === 'soberania_transmutacion' ? null : 'soberania_transmutacion')}
          style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.3rem' }}>🛡️</span>
            <div style={{ textAlign: 'left' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--white-soft)' }}>Soberanía y Transmutación</h3>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>Transmuta deseos y firma pactos de voluntad inquebrantable</p>
            </div>
          </div>
          {openSection === 'soberania_transmutacion' ? <ChevronUp size={16} color="var(--gold-mid)" /> : <ChevronDown size={16} color="var(--gold-mid)" />}
        </button>

        {openSection === 'soberania_transmutacion' && (
          <div className="animate-fadeIn" style={{ padding: '0 20px 20px', borderTop: '1px solid var(--black-border)' }}>
            
            {/* Sub-selector de Soberanía */}
            <div className="subtab-container" style={{ marginTop: '16px', marginBottom: '16px' }}>
              <button 
                className={`btn-tab ${subTabSoberania === 'deseo' ? 'active' : ''}`}
                onClick={() => setSubTabSoberania('deseo')}
                style={{ flex: 1, fontSize: '0.68rem', padding: '6px 12px' }}
              >
                🔥 Transmutador de Deseo
              </button>
              <button 
                className={`btn-tab ${subTabSoberania === 'contratos' ? 'active' : ''}`}
                onClick={() => setSubTabSoberania('contratos')}
                style={{ flex: 1, fontSize: '0.68rem', padding: '6px 12px' }}
              >
                📜 Pactos de Voluntad
              </button>
            </div>

            {subTabSoberania === 'deseo' && (
              <div className="animate-fadeIn" style={{ paddingTop: '8px' }}>
                <TransmutadorDeseoView />
              </div>
            )}

            {subTabSoberania === 'contratos' && (
              <div className="animate-fadeIn" style={{ paddingTop: '8px' }}>
                {(() => {
                  let list = [];
                  try {
                    list = JSON.parse(localStorage.getItem('rtg_sovereignty_contracts') || '[]');
                    if (!Array.isArray(list)) list = [];
                  } catch (e) {}
                  if (list.length === 0) {
                    return (
                      <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', fontStyle: 'italic', textAlign: 'center', margin: '10px 0' }}>
                        Sin contratos firmados. Tu voluntad aún no ha sido desafiada en crisis extremas.
                      </p>
                    );
                  }
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {list.length > 5 && (
                        <div style={{ background: 'rgba(212,168,83,0.1)', border: '1px solid var(--gold-mid)', padding: '12px', borderRadius: '10px', fontSize: '0.72rem', color: 'var(--gold-light)', fontWeight: 700, textAlign: 'center' }}>
                          ⚜️ {VOICE.contract_milestone(list.length)}
                        </div>
                      )}
                      {list.map(c => (
                        <div key={c.id} style={{ padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.62rem', color: 'var(--gold-mid)', fontWeight: 700 }}>Pacto de Voluntad</span>
                            <span style={{ fontSize: '0.55rem', color: 'var(--white-dim)', fontFamily: 'var(--font-mono)' }}>{c.date} {c.time}</span>
                          </div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--white-soft)', margin: '0 0 6px', lineHeight: 1.4 }}>
                            Tentación resistida: <strong>{c.temptation}</strong>
                          </p>
                          <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0, borderLeft: '2px solid rgba(212,168,83,0.3)', paddingLeft: '8px' }}>
                            Firmado digitalmente por: {c.signature}
                          </p>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── SECCIÓN 2: CÁMARA DE RESPIRACIÓN (ORÁCULO & MOTORES) ── */}
      <div style={{ marginBottom: '12px', background: 'var(--black-card)', border: '1px solid rgba(212,168,83,0.3)', borderRadius: '16px', overflow: 'hidden' }}>
        <button 
          onClick={() => setOpenSection(openSection === 'respiracion' ? null : 'respiracion')}
          style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.3rem' }}>🌬️</span>
            <div style={{ textAlign: 'left' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--white-soft)' }}>Cámara de Respiración (Oráculo)</h3>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>Diagnostica tu estado o ejecuta técnicas de alto rendimiento</p>
            </div>
          </div>
          {openSection === 'respiracion' ? <ChevronUp size={16} color="var(--gold-mid)" /> : <ChevronDown size={16} color="var(--gold-mid)" />}
        </button>

        {openSection === 'respiracion' && (
          <div className="animate-fadeIn" style={{ padding: '0 20px 20px', borderTop: '1px solid var(--black-border)' }}>
            
            {/* Sub-selector de Respiración */}
            <div className="subtab-container" style={{ marginTop: '16px', marginBottom: '16px' }}>
              <button 
                className={`btn-tab ${subTabRespiracion === 'oraculo' ? 'active' : ''}`}
                onClick={() => setSubTabRespiracion('oraculo')}
                style={{ flex: 1, fontSize: '0.68rem', padding: '6px 12px' }}
              >
                🔮 Oráculo de Estado
              </button>
              <button 
                className={`btn-tab ${subTabRespiracion === 'motores' ? 'active' : ''}`}
                onClick={() => setSubTabRespiracion('motores')}
                style={{ flex: 1, fontSize: '0.68rem', padding: '6px 12px' }}
              >
                ⚡ Motores de Aliento
              </button>
            </div>

            {subTabRespiracion === 'oraculo' && (
              <div className="animate-fadeIn" style={{ paddingTop: '8px' }}>
                <div style={{ padding: '8px 0 10px' }}>
                  {oraclePaso < 2 ? (
                    <div style={{ opacity: oracleAnimando ? 0 : 1, transition: 'opacity 0.2s' }}>
                      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                        <p style={{ fontSize: '0.52rem', fontWeight: 700, letterSpacing: '0.15em', color: 'var(--white-dim)', marginBottom: '6px' }}>
                          PASO {oraclePaso + 1} DE 2
                        </p>
                        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginBottom: '12px' }}>
                          {[0, 1].map(i => (
                            <div key={i} style={{ width: '32px', height: '2.5px', borderRadius: '99px', background: i <= oraclePaso ? 'var(--gold-mid)' : 'rgba(255,255,255,0.08)' }} />
                          ))}
                        </div>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--white-soft)', lineHeight: 1.4 }}>
                          {oraclePreguntaActual.texto}
                        </h4>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {oraclePreguntaActual.opciones.map((op, i) => (
                          <button 
                            key={i} 
                            onClick={() => handleOracleElegir(op)} 
                            style={{ 
                              background: 'rgba(255,255,255,0.01)', 
                              border: '1px solid var(--black-border)', 
                              borderRadius: '12px', 
                              padding: '12px 16px', 
                              textAlign: 'left', 
                              cursor: 'pointer', 
                              transition: 'all 0.2s', 
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '12px' 
                            }}
                            onMouseEnter={e => { 
                              e.currentTarget.style.border = '1px solid rgba(212,168,83,0.35)'; 
                              e.currentTarget.style.background = 'rgba(212,168,83,0.03)'; 
                            }}
                            onMouseLeave={e => { 
                              e.currentTarget.style.border = '1px solid var(--black-border)'; 
                              e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; 
                            }}
                          >
                            <span style={{ fontSize: '1.3rem' }}>{op.icon}</span>
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--white-soft)', marginBottom: '1px' }}>{op.label}</p>
                              {op.desc && <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>{op.desc}</p>}
                            </div>
                            <ArrowRight size={14} color="var(--white-dim)" />
                          </button>
                        ))}
                      </div>
                      {oraclePaso === 1 && (
                        <button 
                          onClick={handleOracleReset} 
                          style={{ background: 'none', border: 'none', color: 'var(--gold-mid)', fontSize: '0.7rem', cursor: 'pointer', display: 'block', margin: '14px auto 0', textDecoration: 'underline' }}
                        >
                          ← Volver al inicio
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {subTabRespiracion === 'motores' && (
              <div className="animate-fadeIn" style={{ paddingTop: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {MOTORES_TECNICAS.map(tech => (
                    <button
                      key={tech.id}
                      onClick={() => loadTechnique(tech)}
                      style={{
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--black-border)',
                        borderRadius: '14px',
                        padding: '14px 12px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.25s',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '135px'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.border = `1px solid ${tech.color}66`;
                        e.currentTarget.style.boxShadow = `0 4px 15px ${tech.glowColor}`;
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.border = '1px solid var(--black-border)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '1.4rem' }}>{tech.emoji}</span>
                          <span style={{ fontSize: '0.48rem', fontWeight: 700, color: tech.color, background: `${tech.color}15`, padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.05em' }}>
                            {tech.estado}
                          </span>
                        </div>
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--white-soft)', marginBottom: '4px' }}>{tech.name}</h4>
                        <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {tech.purpose}
                        </p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.03)', marginTop: '6px', width: '100%' }}>
                        <span style={{ fontSize: '0.52rem', color: 'var(--white-dim)' }}>Ideal: {tech.duracion}</span>
                        <ChevronRight size={10} color={tech.color} />
                      </div>
                    </button>
                  ))}
                </div>

                {/* ⏱️ HISTORIAL DE APNEA / BREATH HOLD TRACKER */}
                <div style={{ marginTop: '20px', borderTop: '1px dashed var(--black-border)', paddingTop: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Timer size={16} color="var(--gold-mid)" />
                    <span className="label" style={{ color: 'var(--gold-mid)', fontSize: '0.62rem', letterSpacing: '0.12em' }}>
                      {lang.startsWith('en') ? 'APNEA RETENTION HISTORY (WIM HOF)' : 'HISTORIAL DE APNEA Y RETENCIÓN (WIM HOF)'}
                    </span>
                  </div>

                  {breathHoldLog.length === 0 ? (
                    <div style={{ background: 'var(--black-void)', border: '1px solid var(--black-border)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
                      <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                        {lang.startsWith('en')
                          ? 'No apnea sessions recorded yet. Run "Llama Interna" to track your progress.'
                          : 'Aún no tienes sesiones de apnea registradas. Completa la técnica "Llama Interna" para comenzar.'}
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {/* SVG line chart */}
                      {breathHoldLog.length >= 2 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--black-void)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '12px' }}>
                          <div style={{ height: '110px', display: 'flex', justifyContent: 'center' }}>
                            <svg width="340" height="100" viewBox="0 0 340 100">
                              {/* Y-axis helper grids */}
                              {[30, 60, 90, 120, 180].map(val => {
                                const maxVal = Math.max(...breathHoldLog.map(x => x.seconds), 120);
                                const y = 90 - (val / maxVal) * 80;
                                if (y < 10 || y > 90) return null;
                                return (
                                  <g key={val}>
                                    <line x1="30" y1={y} x2="330" y2={y} stroke="rgba(255,255,255,0.04)" strokeDasharray="2,2" />
                                    <text x="5" y={y + 3} fill="var(--white-dim)" fontSize="7" fontFamily="var(--font-mono)">{fmtTime(val)}</text>
                                  </g>
                                );
                              })}

                              {/* Line and Points */}
                              {(() => {
                                const last10 = breathHoldLog.slice(-10);
                                const maxVal = Math.max(...last10.map(x => x.seconds), 120);
                                const points = last10.map((item, idx) => {
                                  const x = 35 + idx * (290 / (Math.max(last10.length - 1, 1)));
                                  const y = 90 - (item.seconds / maxVal) * 80;
                                  return { x, y, seconds: item.seconds };
                                });

                                const dPath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                                return (
                                  <g>
                                    <path d={dPath} fill="none" stroke="var(--gold-mid)" strokeWidth="2.5" style={{ transition: 'all 0.3s' }} />
                                    {points.map((p, idx) => (
                                      <g key={idx}>
                                        <circle cx={p.x} cy={p.y} r="4.5" fill="#000" stroke="var(--gold-light)" strokeWidth="2.5" />
                                        {(idx === points.length - 1 || idx === 0) && (
                                          <text x={p.x} y={p.y - 8} fill="var(--gold-light)" fontSize="8" fontFamily="var(--font-mono)" textAnchor="middle" fontWeight="bold">
                                            {fmtTime(p.seconds)}
                                          </text>
                                        )}
                                      </g>
                                    ))}
                                  </g>
                                );
                              })()}
                            </svg>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.52rem', color: 'var(--white-dim)', padding: '0 8px' }}>
                            <span>{lang.startsWith('en') ? 'OLDER' : 'MÁS ANTIGUAS'}</span>
                            <span>{lang.startsWith('en') ? 'LATEST' : 'ÚLTIMA SESIÓN'}</span>
                          </div>
                        </div>
                      ) : null}

                      {/* List of last 5 entries */}
                      <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '10px 14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', fontWeight: 700, color: 'var(--white-dim)', borderBottom: '1px dashed var(--black-border)', paddingBottom: '6px', marginBottom: '8px' }}>
                          <span>{lang.startsWith('en') ? 'Date' : 'Fecha'}</span>
                          <span>{lang.startsWith('en') ? 'Apnea Time' : 'Tiempo de Apnea'}</span>
                        </div>
                        {breathHoldLog.slice(-5).reverse().map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--white-soft)', padding: '4px 0' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--white-dim)' }}>
                              {new Date(item.date).toLocaleDateString(lang.startsWith('en') ? 'en-US' : 'es-CO', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <strong style={{ color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>⚡ {fmtTime(item.seconds)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────
          MÓDULO: 📿 CÓDICE DE PRANAYAMA & KUMBHAKA (MAESTRÍA MILENARIA)
          ───────────────────────────────────────────────────────────────────────── */}
      <div id="alquimia-pranayama-codex" style={{ marginBottom: '12px', background: 'var(--black-card)', border: '1px solid rgba(212,168,83,0.35)', borderRadius: '16px', overflow: 'hidden' }}>
        <button 
          onClick={() => setOpenSection(openSection === 'pranayama_codex' ? null : 'pranayama_codex')}
          style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.3rem' }}>📿</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--gold-light)' }}>
                  {lang.startsWith('en') ? 'Pranayama & Kumbhaka Codex' : 'Códice de Pranayama & Kumbhaka'}
                </h3>
                <span style={{ fontSize: '0.48rem', fontWeight: 900, color: 'var(--gold-mid)', background: 'rgba(212,168,83,0.15)', border: '1px solid rgba(212,168,83,0.3)', padding: '1px 6px', borderRadius: '4px' }}>
                  {lang.startsWith('en') ? 'ANCIENT MASTERY' : 'MAESTRÍA MILENARIA'}
                </span>
              </div>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>
                {lang.startsWith('en') 
                  ? 'The science of life force: Sahita & Kevala Kumbhaka, Nadis, Bandhas and 8 Classical Techniques' 
                  : 'La ciencia de la energía vital: Sahita & Kevala Kumbhaka, Nadis, Bandhas y las 8 Técnicas Clásicas'}
              </p>
            </div>
          </div>
          {openSection === 'pranayama_codex' ? <ChevronUp size={16} color="var(--gold-mid)" /> : <ChevronDown size={16} color="var(--gold-mid)" />}
        </button>

        {openSection === 'pranayama_codex' && (
          <div className="animate-fadeIn" style={{ padding: '0 20px 20px', borderTop: '1px solid var(--black-border)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* 1. LA DOCTRINA CENTRAL */}
            <div style={{ background: 'rgba(212,168,83,0.03)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: '12px', padding: '14px', marginTop: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Sparkles size={15} color="var(--gold-mid)" />
                <h4 style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--gold-light)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {lang.startsWith('en') ? '1. The Central Doctrine: Sahita vs. Kevala Kumbhaka' : '1. La Doctrina Central: Sahita vs. Kevala Kumbhaka'}
                </h4>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.5, margin: '0 0 10px 0' }}>
                {lang.startsWith('en')
                  ? 'All pranayama converges into two levels of breath retention:'
                  : 'Toda la ciencia pránica se resume en dos niveles de retención (Kumbhaka):'}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--black-border)', borderRadius: '8px', padding: '10px' }}>
                  <strong style={{ fontSize: '0.68rem', color: 'var(--gold-mid)', display: 'block', marginBottom: '3px' }}>
                    ⚡ Sahita Kumbhaka
                  </strong>
                  <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', lineHeight: 1.4, display: 'block' }}>
                    {lang.startsWith('en')
                      ? 'Conscious retention with voluntary effort. You decide when and how long to hold the air. It is the training gym.'
                      : 'Retención consciente "con esfuerzo". La que decides y controlas tú. Es el gimnasio y la forja de la disciplina.'}
                  </span>
                </div>
                <div style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '10px' }}>
                  <strong style={{ fontSize: '0.68rem', color: '#10B981', display: 'block', marginBottom: '3px' }}>
                    🌌 Kevala Kumbhaka
                  </strong>
                  <span style={{ fontSize: '0.62rem', color: 'var(--white-dim)', lineHeight: 1.4, display: 'block' }}>
                    {lang.startsWith('en')
                      ? 'Pure, spontaneous retention. The breath suspends itself with zero anxiety or effort because body and mind are completely still.'
                      : 'Retención pura y espontánea. No se fuerza: aparece sola cuando cuerpo y mente están tan quietos que el impulso respiratorio cesa sin ansiedad.'}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. PRANA Y VOCABULARIO ESENCIAL (NADIS & BANDHAS) */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '14px' }}>
              <h4 style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--white-soft)', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {lang.startsWith('en') ? '2. Bioenergetic Anatomy: Nadis & Bandhas' : '2. Anatomía Bioenergética: Nadis & Bandhas'}
              </h4>
              <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', lineHeight: 1.5, margin: '0 0 10px 0' }}>
                {lang.startsWith('en')
                  ? 'Pranayama is not merely pulmonary gymnastics: it is the science of regulating vitality (Prana) through breath control. Respiración agitada = mente agitada; respiración quieta = mente quieta.'
                  : '"Prana" es energía vital; "Ayama" es extensión o maestría. No es gimnasia pulmonar: es la ciencia de modular la bioenergía. Respiración agitada = mente agitada; respiración quieta = mente quieta.'}
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ padding: '8px 10px', background: 'rgba(96,165,250,0.06)', borderLeft: '3px solid #60A5FA', borderRadius: '4px' }}>
                  <strong style={{ fontSize: '0.68rem', color: '#60A5FA' }}>Ida Nadi (Lunar / Femenino / Izquierdo):</strong>
                  <p style={{ fontSize: '0.62rem', color: 'var(--white-soft)', margin: '2px 0 0 0' }}>
                    {lang.startsWith('en') ? 'Governs coolness, parasympathetic recovery, and deep introspection.' : 'Gobierna el enfriamiento, la calma parasimpática y la introspección profunda.'}
                  </p>
                </div>
                <div style={{ padding: '8px 10px', background: 'rgba(245,158,11,0.06)', borderLeft: '3px solid #F59E0B', borderRadius: '4px' }}>
                  <strong style={{ fontSize: '0.68rem', color: '#F59E0B' }}>Pingala Nadi (Solar / Masculino / Derecho):</strong>
                  <p style={{ fontSize: '0.62rem', color: 'var(--white-soft)', margin: '2px 0 0 0' }}>
                    {lang.startsWith('en') ? 'Governs metabolic fire, sympathetic drive, physical action, and analytical logic.' : 'Gobierna el fuego metabólico, el impulso simpático, la acción física y la claridad lógica.'}
                  </p>
                </div>
                <div style={{ padding: '8px 10px', background: 'rgba(168,85,247,0.06)', borderLeft: '3px solid #A855F7', borderRadius: '4px' }}>
                  <strong style={{ fontSize: '0.68rem', color: '#A855F7' }}>Sushumna Nadi (Eje Central / Columna):</strong>
                  <p style={{ fontSize: '0.62rem', color: 'var(--white-soft)', margin: '2px 0 0 0' }}>
                    {lang.startsWith('en') ? 'When Ida and Pingala are in equilibrium, the central channel unlocks, giving rise to Dhyana and Samadhi (flow state).' : 'Cuando Ida y Pingala se equilibran, el canal central se abre, dando paso a estados de concentración suprema y Samadhi.'}
                  </p>
                </div>
              </div>

              <div style={{ marginTop: '12px', borderTop: '1px dashed var(--black-border)', paddingTop: '10px' }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-mid)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  🔒 {lang.startsWith('en') ? 'The Three Locks (Bandhas)' : 'Los Tres Cierres (Bandhas)'}
                </span>
                <p style={{ fontSize: '0.65rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 6px 0' }}>
                  {lang.startsWith('en')
                    ? 'In dedicated retention, breath does not go alone: it is sealed with internal muscular locks to contain pressure and energy:'
                    : 'En la práctica seria, la retención se combina con cierres para contener la energía y no dejar que la presión se disperse:'}
                </p>
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.64rem', color: 'var(--white-soft)', lineHeight: 1.4 }}>
                  <li><strong>Mula Bandha:</strong> Contracción y elevación consciente del piso pélvico.</li>
                  <li><strong>Uddiyana Bandha:</strong> Vacío abdominal llevado hacia adentro y arriba tras la exhalación.</li>
                  <li><strong>Jalandhara Bandha:</strong> Mentón apoyado contra el esternón para proteger la presión cervical y carotídea.</li>
                  <li><strong>Maha Bandha:</strong> El "Gran Cierre", activando los tres candados en simultáneo durante la apnea.</li>
                </ul>
              </div>
            </div>

            {/* 3. BASE FÍSICA: RESPIRACIÓN DE 3 PARTES */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--white-soft)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {lang.startsWith('en') ? '3. Physical Foundation: 3-Part Yogic Breath (Dirga)' : '3. La Base Física: Respiración de Tres Partes (Dirga)'}
                </h4>
                <button
                  onClick={() => {
                    const tech = MOTORES_TECNICAS.find(t => t.id === 'prana_dirga');
                    if (tech) loadTechnique(tech);
                  }}
                  className="btn-gold"
                  style={{ padding: '3px 8px', fontSize: '0.52rem', fontWeight: 800, borderRadius: '4px', border: 'none' }}
                >
                  ⚡ {lang.startsWith('en') ? 'PRACTICE' : 'PRACTICAR'}
                </button>
              </div>
              <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4, margin: '0 0 8px 0' }}>
                {lang.startsWith('en')
                  ? 'The foundational prerequisite for all pranayama. Fill the torso sequentially: 1st Abdomen (diaphragm drops), 2nd Ribs (lateral expansion), 3rd High Chest (collarbones rise slightly). Exhale releasing in reverse order.'
                  : 'La habilidad indispensable que sostiene a todas las técnicas. Llena el torso en orden: 1° Abdomen (el diafragma baja y el vientre se expande), 2° Costillas (se abren a los lados), 3° Clavicular (pecho alto se eleva sutilmente). Suelta todo en orden inverso al exhalar.'}
              </p>
            </div>

            {/* 4. LAS 8 TÉCNICAS CLÁSICAS (CON ACCESO DIRECTO) */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '14px' }}>
              <h4 style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--gold-light)', margin: '0 0 10px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {lang.startsWith('en') ? '4. The 8 Classical Pranayamas' : '4. Las 8 Técnicas Clásicas de Pranayama'}
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {[
                  { id: 'prana_surya', name: 'Surya Bhedana', icon: '☀️', desc: 'Inhala fosa derecha, retén, exhala izquierda. Activa y calienta.' },
                  { id: 'prana_ujjayi', name: 'Ujjayi', icon: '🌊', desc: 'Constricción suave de glotis. Susurro de olas que pacifica el ritmo vagal.' },
                  { id: 'prana_sitali', name: 'Sitali / Sitkari', icon: '❄️', desc: 'Inhalación bucal fría (lengua/dientes). Enfría la sangre y disipa la ira.' },
                  { id: 'prana_bhramari', name: 'Bhramari', icon: '🐝', desc: 'Zumbido de abeja con oídos tapados. Óxido nítrico y calma inmediata.' },
                  { id: 'fuego_01', name: 'Bhastrika', icon: '🔥', desc: 'Fuelle explosivo diafragmático. La más intensa: hiperoxigenación de fuego.' },
                  { id: null, name: 'Murcha', icon: '🌌', desc: 'Avanzada: retención prolongada + bloqueo de mentón para quietud mental extrema.' },
                  { id: null, name: 'Plavini', icon: '🪶', desc: 'Práctica tradicional de retención en estómago para flotabilidad corporal.' },
                  { id: 'fuego_02', name: 'Llama Interna', icon: '⚡', desc: '30 hiperventilaciones + apnea en vacío prolongada (Tummo/Wim Hof).' }
                ].map((item, idx) => (
                  <div 
                    key={idx}
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--black-border)',
                      borderRadius: '8px',
                      padding: '8px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '6px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                        <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                        <strong style={{ fontSize: '0.68rem', color: 'var(--white-soft)' }}>{item.name}</strong>
                      </div>
                      <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.3 }}>
                        {item.desc}
                      </p>
                    </div>
                    {item.id && (
                      <button
                        onClick={() => {
                          const tech = MOTORES_TECNICAS.find(t => t.id === item.id);
                          if (tech) loadTechnique(tech);
                        }}
                        style={{
                          background: 'rgba(212,168,83,0.1)',
                          border: '1px solid rgba(212,168,83,0.3)',
                          borderRadius: '4px',
                          color: 'var(--gold-mid)',
                          fontSize: '0.5rem',
                          fontWeight: 800,
                          padding: '3px 6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '3px',
                          marginTop: '2px'
                        }}
                      >
                        <Play size={8} /> CARGAR MOTOR
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 5. PROTOCOLO PROGRESIVO Y CIENCIA VS TRADICIÓN */}
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '12px', padding: '14px' }}>
              <h4 style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--white-soft)', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {lang.startsWith('en') ? '5. Progressive Ratio (1:4:2) & Precautions' : '5. Progresión (1:4:2), Ciencia & Precauciones'}
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.64rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                  • <strong>Semanas 1-2:</strong> Solo Respiración de Tres Partes acostado y de pie.
                </p>
                <p style={{ fontSize: '0.64rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                  • <strong>Semanas 3-4:</strong> Ujjayi suave sin retención y respiración alternada por fosas.
                </p>
                <p style={{ fontSize: '0.64rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                  • <strong>Fase Avanzada (1:4:2):</strong> Inhalar 4s, Retener 16s, Exhalar 8s. <em>Meta de años, no punto de inicio.</em>
                </p>
              </div>

              <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', padding: '8px 10px' }}>
                <strong style={{ fontSize: '0.62rem', color: '#EF4444', textTransform: 'uppercase', display: 'block', marginBottom: '2px' }}>
                  ⚠️ {lang.startsWith('en') ? 'Biological Precaution' : 'Precaución Biológica Soberana'}
                </strong>
                <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', margin: 0, lineHeight: 1.4 }}>
                  Forzar la retención es lo opuesto a lo que buscas: la tensión es lo que debes disolver, no vencer con el ego. Con presión alta, problemas cardíacos, glaucoma o embarazo, no realices retenciones forzadas sin supervisión profesional.
                </p>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────
          MÓDULO: 🔥 LA TRÍADA BIOENERGÉTICA (MASTER RITUAL)
          ───────────────────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '12px', background: 'var(--black-card)', border: '1px solid rgba(212,168,83,0.3)', borderRadius: '16px', overflow: 'hidden' }}>
        <button 
          onClick={() => setOpenSection(openSection === 'triada' ? null : 'triada')}
          style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.3rem' }}>🔥</span>
            <div style={{ textAlign: 'left' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--white-soft)' }}>La Tríada Bioenergética</h3>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>Ritual en 3 pasos para desbloquear, cargar y transmutar energía</p>
            </div>
          </div>
          {openSection === 'triada' ? <ChevronUp size={16} color="var(--gold-mid)" /> : <ChevronDown size={16} color="var(--gold-mid)" />}
        </button>

        {openSection === 'triada' && (
          <div className="animate-fadeIn" style={{ padding: '0 20px 20px', borderTop: '1px solid var(--black-border)' }}>
            
            {/* Introducción */}
            <div style={{ textAlign: 'center', padding: '14px', background: 'rgba(212,168,83,0.03)', borderRadius: '12px', border: '1px solid rgba(212,168,83,0.12)', margin: '16px 0' }}>
              <Flame size={20} color="var(--gold-mid)" style={{ margin: '0 auto 6px' }} />
              <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.5 }}>
                Combina tres fases para limpiar la tensión periférica del cuerpo, acumular carga en el suelo pélvico y transmutarla hacia el sistema nervioso cerebral.
              </p>
            </div>

            {/* Indicador de Pasos del Ritual */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
              {[0, 1, 2].map(idx => (
                <button
                  key={idx}
                  onClick={() => setTriadaPaso(idx)}
                  style={{
                    flex: 1,
                    padding: '8px 4px',
                    borderRadius: '8px',
                    background: triadaPaso === idx ? `${TRIADA_PASOS_INFO[idx].color}12` : 'rgba(255,255,255,0.01)',
                    border: `1px solid ${triadaPaso === idx ? TRIADA_PASOS_INFO[idx].color : 'var(--black-border)'}`,
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ 
                    width: '18px', 
                    height: '18px', 
                    borderRadius: '50%', 
                    background: triadaPaso === idx ? TRIADA_PASOS_INFO[idx].color : 'rgba(255,255,255,0.06)', 
                    margin: '0 auto 4px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: '0.55rem', 
                    fontWeight: 700, 
                    color: triadaPaso === idx ? '#000' : 'var(--white-dim)' 
                  }}>
                    {idx + 1}
                  </div>
                  <p style={{ fontSize: '0.45rem', fontWeight: 700, color: triadaPaso === idx ? TRIADA_PASOS_INFO[idx].color : 'var(--white-dim)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    FASE {idx + 1}
                  </p>
                </button>
              ))}
            </div>

            {/* CONTENIDO INTERACTIVO SEGÚN FASE */}
            
            {/* FASE 1: DIAGNÓSTICO */}
            {triadaPaso === 0 && (
              <div className="animate-fadeIn">
                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
                  <p style={{ fontSize: '0.6rem', fontWeight: 700, color: '#60A5FA', letterSpacing: '0.08em', marginBottom: '6px' }}>FASE 1: DIAGNÓSTICO DEL SISTEMA</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '12px' }}>
                    Antes de acumular bioenergía, debemos asegurar que las vías estén despejadas. Verifica la simetría y tensión física en tu cuerpo.
                  </p>

                  <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--white-dim)', marginBottom: '8px' }}>En este momento, mi sistema está:</p>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    {[
                      { val: true, l: 'SIMÉTRICO / LIBRE', col: '#34D399', icon: '✅' },
                      { val: false, l: 'CON BLOQUEO / TENSO', col: '#FB7185', icon: '⚠️' }
                    ].map(opt => (
                      <button
                        key={String(opt.val)}
                        onClick={() => setTriadaEstado(p => ({ ...p, claro: opt.val, bloqueo: '' }))}
                        style={{
                          flex: 1,
                          padding: '10px 6px',
                          borderRadius: '8px',
                          background: triadaEstado.claro === opt.val ? `${opt.col}18` : 'var(--black-card)',
                          color: triadaEstado.claro === opt.val ? opt.col : 'var(--white-soft)',
                          border: `1px solid ${triadaEstado.claro === opt.val ? opt.col : 'var(--black-border)'}`,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontSize: '0.68rem',
                          textAlign: 'center',
                          transition: 'all 0.2s'
                        }}
                      >
                        <div style={{ fontSize: '1.1rem', marginBottom: '2px' }}>{opt.icon}</div>
                        {opt.l}
                      </button>
                    ))}
                  </div>

                  {triadaEstado.claro === false && (
                    <div className="animate-fadeIn">
                      <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', marginBottom: '6px' }}>¿Dónde detectas la restricción?</p>
                      <input 
                        type="text" 
                        placeholder={VOICE.ph_body_scan} 
                        value={triadaEstado.bloqueo} 
                        onChange={e => setTriadaEstado(p => ({ ...p, bloqueo: e.target.value }))} 
                        className="input-luxury" 
                        style={{ padding: '10px', fontSize: '0.8rem', borderRadius: '8px', marginBottom: '10px' }}
                      />
                      <div style={{ background: 'rgba(251,113,133,0.06)', borderLeft: '3px solid #FB7185', padding: '10px', borderRadius: '6px' }}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#FB7185', marginBottom: '3px' }}>Fórmula de Liberación Física:</p>
                        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
                          Realiza 5 círculos lentos con el cuello. Luego, arquea tu columna en 4 puntos (postura Gato-Vaca) por 6 respiraciones. Al liberar la carga, marca tu estado como LIBRE.
                        </p>
                      </div>
                    </div>
                  )}

                  {triadaEstado.claro === true && (
                    <div style={{ background: 'rgba(52,211,153,0.06)', borderLeft: '3px solid #34D399', padding: '10px', borderRadius: '6px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <CheckCircle2 size={16} color="#34D399" />
                      <p style={{ fontSize: '0.72rem', color: '#34D399', fontWeight: 600 }}>Sistema alineado y receptivo. Listo para Fase 2.</p>
                    </div>
                  )}
                </div>

                {triadaEstado.claro === true && (
                  <button onClick={() => setTriadaPaso(1)} className="btn-gold" style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: '10px' }}>
                    Avanzar a Fase 2 <ChevronRight size={14} />
                  </button>
                )}
              </div>
            )}

            {/* FASE 2: GENERACIÓN ISOMÉTRICA */}
            {triadaPaso === 1 && (
              <div className="animate-fadeIn">
                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(212,168,83,0.2)', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
                  <p style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--gold-mid)', letterSpacing: '0.08em', marginBottom: '6px' }}>FASE 2: COMPRESIÓN ISOMÉTRICA</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '12px' }}>
                    Bloqueamos el drenaje de energía contrayendo el periné y el bajo vientre hacia adentro y arriba, como reteniendo el flujo de fluidos de manera consciente.
                  </p>

                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '8px', padding: '10px', marginBottom: '14px' }}>
                    <p style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--gold-light)', marginBottom: '6px' }}>MÉTODO DE GENERACIÓN:</p>
                    {[
                      'Inhala suave por la nariz.',
                      'Contrae esfínteres y suelo pélvico hacia arriba.',
                      'Sostén la contracción mientras respiras corto y superficial.',
                      'Acumula tiempo en contracción activa.'
                    ].map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.65rem', color: 'var(--gold-mid)' }}>•</span>
                        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.3 }}>{s}</p>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'var(--black-card)', border: `1.5px dashed ${isomActive ? 'var(--gold-mid)' : 'var(--black-border)'}`, borderRadius: '10px' }}>
                    <div>
                      <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', marginBottom: '2px' }}>COMPRESIÓN ACUMULADA</p>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', fontWeight: 700, color: isomActive ? 'var(--gold-mid)' : 'var(--white-soft)' }}>
                        {fmtTime(triadaEstado.comprTot + isomSesion)}
                      </span>
                    </div>
                    <button 
                      onClick={toggleTriadaIsom} 
                      style={{ 
                        background: isomActive ? 'transparent' : 'var(--gold-gradient)', 
                        color: isomActive ? 'var(--gold-mid)' : '#000', 
                        border: isomActive ? '2.5px solid var(--gold-mid)' : 'none', 
                        padding: '10px 18px', 
                        borderRadius: '8px', 
                        fontWeight: 700, 
                        cursor: 'pointer', 
                        fontSize: '0.72rem' 
                      }}
                    >
                      {isomActive ? 'SOLTAR & GUARDAR' : 'CONTRAER RITMO'}
                    </button>
                  </div>
                </div>

                {triadaEstado.comprTot > 0 && !isomActive && (
                  <button onClick={() => setTriadaPaso(2)} className="btn-gold" style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderRadius: '10px' }}>
                    Avanzar a Fase 3 <ChevronRight size={14} />
                  </button>
                )}
              </div>
            )}

            {/* FASE 3: TRANSMUTACIÓN ESPINAL */}
            {triadaPaso === 2 && (
              <div className="animate-fadeIn">
                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
                  <p style={{ fontSize: '0.6rem', fontWeight: 700, color: '#34D399', letterSpacing: '0.08em', marginBottom: '6px' }}>FASE 3: TRANSMUTACIÓN EN COLUMNA</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '12px' }}>
                    Convertimos la compresión en frecuencia activa. Ejecutaremos una ronda de **Llama Interna (Respiración de Fuego)** para transmutar el poder.
                  </p>

                  <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
                    <p style={{ fontSize: '0.68rem', fontWeight: 700, color: '#34D399', marginBottom: '6px' }}>1 CICLO COMPLETO COMPRENDE:</p>
                    {[
                      '30 respiraciones nasales profundas y explosivas.',
                      'Apnea en vacío al máximo (detención de latidos).',
                      'Apnea lleno de recuperación bloqueando la pelvis (15s).'
                    ].map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', marginBottom: '4px' }}>
                        <span style={{ color: '#34D399', fontSize: '0.65rem' }}>•</span>
                        <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.3 }}>{s}</p>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '10px', marginBottom: '14px' }}>
                    <div>
                      <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', marginBottom: '2px' }}>CICLOS COMPLETADOS</p>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 700, color: '#34D399' }}>
                        {triadaEstado.ciclos}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button 
                        onClick={() => setTriadaEstado(prev => ({ ...prev, ciclos: Math.max(0, prev.ciclos - 1) }))}
                        style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'none', border: '1px solid var(--black-border)', color: '#fff', cursor: 'pointer', fontSize: '1.1rem' }}
                      >
                        -
                      </button>
                      <button 
                        onClick={() => setTriadaEstado(prev => ({ ...prev, ciclos: prev.ciclos + 1 }))}
                        style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(52,211,153,0.1)', border: '1px solid #34D399', color: '#34D399', cursor: 'pointer', fontWeight: 700, fontSize: '1.1rem' }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* CARGAR EN REPRODUCTOR */}
                  <button
                    onClick={() => {
                      const found = MOTORES_TECNICAS.find(p => p.id === 'fuego_02'); // Llama Interna
                      loadTechnique(found, true);
                    }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      background: '#34D399',
                      border: 'none',
                      borderRadius: '10px',
                      color: '#000',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 15px rgba(52,211,153,0.25)'
                    }}
                  >
                    <Play size={16} /> INTEGRAR & LANZAR CICLO EN ORBE
                  </button>

                </div>

                {triadaCompleta && (
                  <div className="animate-scaleIn" style={{ background: 'rgba(212,168,83,0.06)', border: '1px solid var(--gold-mid)', borderRadius: '12px', padding: '14px', marginBottom: '14px', textAlign: 'center' }}>
                    <Flame size={20} color="var(--gold-mid)" style={{ margin: '0 auto 6px' }} />
                    <p style={{ fontWeight: 700, color: 'var(--gold-light)', fontSize: '0.8rem', marginBottom: '2px' }}>TRÍADA COMPLETA</p>
                    <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', lineHeight: 1.4 }}>
                      Sistema central cargado con éxito. Bioenergía transmutada hacia hemisferios cerebrales. Frecuencia GOAT activa.
                    </p>
                  </div>
                )}

                <button onClick={handleTriadaReset} className="btn-ghost" style={{ width: '100%', padding: '10px', borderRadius: '10px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <RotateCcw size={12} /> Reiniciar Ritual
                </button>
              </div>
            )}

          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────
          MÓDULO: 🔮 ALQUIMIA MENTAL (REGLA DE BUFFETT - 3 COSAS BUENAS)
          ───────────────────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '12px', background: 'var(--black-card)', border: '1px solid rgba(212,168,83,0.3)', borderRadius: '16px', overflow: 'hidden' }}>
        <button 
          onClick={() => setOpenSection(openSection === 'mental' ? null : 'mental')}
          style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.3rem' }}>🔮</span>
            <div style={{ textAlign: 'left' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--white-soft)' }}>Alquimia Mental</h3>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>Transmuta adversidades con la Regla de 3 cosas buenas</p>
            </div>
          </div>
          {openSection === 'mental' ? <ChevronUp size={16} color="var(--gold-mid)" /> : <ChevronDown size={16} color="var(--gold-mid)" />}
        </button>

        {openSection === 'mental' && (
          <div className="animate-fadeIn" style={{ padding: '0 20px 20px', borderTop: '1px solid var(--black-border)' }}>
            <div style={{ paddingTop: '16px' }}>
              <AlquimiaMentalView />
            </div>
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────
          MÓDULO: 👋🏼 MUDRAS Y CHAKRAS
          ───────────────────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '12px', background: 'var(--black-card)', border: '1px solid rgba(212,168,83,0.3)', borderRadius: '16px', overflow: 'hidden' }}>
        <button 
          onClick={() => setOpenSection(openSection === 'mudras' ? null : 'mudras')}
          style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '1.3rem' }}>👋🏼</span>
            <div style={{ textAlign: 'left' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--white-soft)' }}>Mudras y Chakras</h3>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)' }}>7 Niveles de control de bio-frecuencia en tu canal central</p>
            </div>
          </div>
          {openSection === 'mudras' ? <ChevronUp size={16} color="var(--gold-mid)" /> : <ChevronDown size={16} color="var(--gold-mid)" />}
        </button>

        {openSection === 'mudras' && (
          <div className="animate-fadeIn" style={{ padding: '0 20px 20px', borderTop: '1px solid var(--black-border)' }}>
            


            {/* Filtros MudraPresets */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', overflowX: 'auto', paddingBottom: '4px' }}>
              {mudraPresets.map((preset, idx) => (
                <button 
                  key={idx} 
                  onClick={() => {
                    const firstId = preset.mudraIds[0];
                    const found = mudras.find(m => m.id === firstId);
                    if (found) setSelectedMudraPreview(found);
                  }}
                  style={{ 
                    flexShrink: 0, 
                    padding: '8px 12px', 
                    borderRadius: '8px', 
                    background: 'rgba(212,168,83,0.04)', 
                    border: '1px solid rgba(212,168,83,0.15)', 
                    cursor: 'pointer', 
                    textAlign: 'left'
                  }}
                >
                  <p style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--gold-mid)', marginBottom: '1px' }}>{preset.label}</p>
                  <p style={{ fontSize: '0.5rem', color: 'var(--white-dim)' }}>{preset.description}</p>
                </button>
              ))}
            </div>

            {/* Lista Chakras Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {mudras.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMudraPreview(m)}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--black-border)',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.25s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    position: 'relative'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.border = `1px solid ${m.color}55`;
                    e.currentTarget.style.boxShadow = `0 0 15px ${m.glowColor}`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.border = '1px solid var(--black-border)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Icono Chakra */}
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: `${m.color}15`, border: `1px solid ${m.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                    {m.icon}
                  </div>
                  
                  {/* Detalles */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--white-soft)' }}>{m.name}</h4>
                      <span style={{ fontSize: '0.5rem', fontWeight: 700, color: m.color, background: `${m.color}10`, padding: '1px 6px', borderRadius: '4px' }}>
                        {m.mantra}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.62rem', color: m.color, fontWeight: 600 }}>{m.purpose}</p>
                    <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)' }}>{m.subtitle}</p>
                  </div>

                  {/* Nivel */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', flexShrink: 0 }}>
                    <span style={{ fontSize: '0.45rem', fontWeight: 700, color: 'var(--white-dim)', letterSpacing: '0.03em' }}>NIVEL</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: m.color }}>{m.level}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* 💡 Consejos de Experto — Colapsable */}
            <button
              onClick={() => setShowTips(!showTips)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(212,168,83,0.03)',
                border: '1px solid rgba(212,168,83,0.12)',
                borderRadius: '10px',
                padding: '10px 14px',
                cursor: 'pointer',
                marginTop: '6px',
                transition: 'all 0.2s'
              }}
            >
              <span style={{ fontSize: '0.6rem', fontWeight: 800, color: 'var(--gold-mid)', letterSpacing: '0.06em' }}>
                💡 CONSEJOS DE EXPERTO PARA TU PRÁCTICA
              </span>
              {showTips ? <ChevronUp size={14} color="var(--gold-mid)" /> : <ChevronDown size={14} color="var(--gold-mid)" />}
            </button>
            {showTips && (
              <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                {mudraTips.map((t, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: '10px', alignItems: 'flex-start',
                    background: 'rgba(255,255,255,0.015)', border: '1px solid var(--black-border)',
                    borderRadius: '10px', padding: '10px 12px'
                  }}>
                    <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: '1px' }}>{t.icon}</span>
                    <div>
                      <p style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--gold-mid)', margin: '0 0 2px 0' }}>{t.title}</p>
                      <p style={{ fontSize: '0.6rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.4 }}>{t.tip}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* ── LIGHTBOX ZOOM DE MUDRAS PREMIUM ── */}
      {isMudraZoomOpen && createPortal(
        <div 
          className="animate-fadeIn"
          style={{
            position: 'fixed',
            inset: 0,
            background: theme === 'light' ? 'rgba(245, 239, 235, 0.96)' : 'rgba(5, 5, 7, 0.96)',
            backdropFilter: 'blur(20px)',
            zIndex: 99999999,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '24px 20px',
            boxSizing: 'border-box'
          }}
        >
          {/* Ocultar barra de navegación de la PWA globalmente de forma temporal */}
          <style>{`
            nav { display: none !important; }
            .fab-emergencia { display: none !important; }
          `}</style>

          {/* Header */}
          <div style={{ width: '100%', maxWidth: '440px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 900, color: 'var(--gold-mid)', margin: 0, letterSpacing: '0.04em' }}>GUÍA DE POSES DEL SOBERANO</h3>
              <p style={{ fontSize: '0.62rem', color: 'var(--white-dim)', margin: 0 }}>Inspecciona la colocación exacta de tus manos</p>
            </div>
            <button 
              onClick={() => { setIsMudraZoomOpen(false); setMudraZoomScale(1); }}
              style={{ background: 'rgba(251, 113, 133, 0.08)', border: '1px solid rgba(251, 113, 133, 0.2)', borderRadius: '8px', padding: '6px 12px', color: '#FB7185', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 900 }}
            >
              <X size={14} /> CERRAR
            </button>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <button 
              onClick={() => setMudraZoomScale(s => Math.max(0.8, s - 0.2))}
              className="btn-ghost" 
              style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '0.68rem', color: '#fff', borderColor: 'rgba(255,255,255,0.08)' }}
            >
              🔎 Zoom Out [-]
            </button>
            <button 
              onClick={() => setMudraZoomScale(1.2)}
              className="btn-ghost" 
              style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '0.68rem', color: '#fff', borderColor: 'rgba(255,255,255,0.08)' }}
            >
              🔄 Reset (120%)
            </button>
            <button 
              onClick={() => setMudraZoomScale(s => Math.min(3, s + 0.2))}
              className="btn-ghost" 
              style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '0.68rem', color: '#fff', borderColor: 'rgba(255,255,255,0.08)' }}
            >
              🔍 Zoom In [+]
            </button>
          </div>

          {/* Image Container with Scroll & Zoom */}
          <div 
            style={{ 
              width: '100%', 
              maxWidth: '440px', 
              height: '50vh', 
              background: '#000000', 
              border: '1.5px solid rgba(212, 168, 83, 0.25)', 
              borderRadius: '20px', 
              overflow: 'auto', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              boxShadow: '0 10px 40px rgba(0,0,0,0.85)',
              position: 'relative'
            }}
          >
            <div style={{ 
              transform: `scale(${mudraZoomScale})`, 
              transformOrigin: 'center center', 
              transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)', 
              padding: '0',
              minWidth: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'grab'
            }}>
              <img 
                src={getMudraPoseUrl(activeTech?.id)} 
                alt="Guide Mudras Zoomed"
                style={{ 
                  width: '100%', 
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  pointerEvents: 'none'
                }} 
              />
            </div>
          </div>
          
          <p style={{ fontSize: '0.58rem', color: 'var(--white-dim)', marginTop: '14px', textAlign: 'center', letterSpacing: '0.02em', lineHeight: 1.4 }}>
            💡 Desliza o haz scroll dentro del panel para ver el resto de poses de manos cuando el zoom esté activo.
          </p>
        </div>,
        document.body
      )}

      {/* ─── MODAL PREMIUM DE PREVISUALIZACIÓN DE MUDRA (MUDRAS OFC) ─── */}
      {selectedMudraPreview && createPortal(
        <div 
          className="animate-fadeIn"
          style={{
            position: 'fixed',
            inset: 0,
            background: theme === 'light' ? 'rgba(245, 239, 235, 0.85)' : 'rgba(3, 3, 5, 0.96)',
            backdropFilter: 'blur(25px)',
            zIndex: 99999999,
            display: 'grid',
            placeItems: 'center',
            padding: '24px 16px',
            boxSizing: 'border-box',
            overflowY: 'auto'
          }}
        >
          {/* Ocultar barra de navegación de la PWA globalmente de forma temporal */}
          <style>{`
            nav { display: none !important; }
            .fab-emergencia { display: none !important; }
          `}</style>

          <div 
            className="animate-scaleIn card" 
            style={{ 
              width: '100%', 
              maxWidth: '440px', 
              maxHeight: '85vh',
              overflowY: 'auto',
              background: theme === 'light' ? 'var(--black-card)' : 'linear-gradient(135deg, #09090c 0%, #101015 100%)', 
              border: `1.5px solid ${selectedMudraPreview.color}44`, 
              boxShadow: theme === 'light' ? `0 25px 60px rgba(0,0,0,0.1), 0 0 35px ${selectedMudraPreview.color}15` : `0 25px 60px rgba(0,0,0,0.85), 0 0 35px ${selectedMudraPreview.color}15`,
              borderRadius: '24px', 
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              position: 'relative'
            }}
          >
            {/* Cabecera / Badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ 
                fontSize: '0.62rem', 
                fontWeight: 900, 
                color: selectedMudraPreview.color, 
                background: `${selectedMudraPreview.color}15`, 
                padding: '4px 10px', 
                borderRadius: '8px',
                border: `1px solid ${selectedMudraPreview.color}33`,
                letterSpacing: '0.08em'
              }}>
                NIVEL {selectedMudraPreview.level} • CHAKRA {selectedMudraPreview.chakra.toUpperCase()}
              </span>
              <button 
                onClick={() => { setSelectedMudraPreview(null); setShowDeepDive(false); }}
                style={{ 
                  background: 'rgba(255,255,255,0.03)', 
                  border: '1px solid rgba(255,255,255,0.08)', 
                  borderRadius: '50%', 
                  width: '28px', 
                  height: '28px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  color: 'var(--white-dim)', 
                  cursor: 'pointer' 
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Pose de las Manos con Imagen */}
            <div style={{
              borderRadius: '16px',
              overflow: 'hidden',
              border: `1.5px solid ${selectedMudraPreview.color}33`,
              background: '#000000',
              padding: '0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              flexShrink: 0,
              height: '210px',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8)'
            }}>
              <img 
                src={getMudraPoseUrl(selectedMudraPreview.id)} 
                alt={`Pose de las manos para ${selectedMudraPreview.name}`}
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'contain', 
                  display: 'block'
                }}
              />
            </div>

            {/* Textos Informativos */}
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--white-soft)', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{selectedMudraPreview.icon}</span>
                {selectedMudraPreview.name}
              </h3>
              <p style={{ fontSize: '0.74rem', color: selectedMudraPreview.color, fontWeight: 700, margin: '0 0 6px 0' }}>
                {selectedMudraPreview.purpose} • Mantra: <span style={{ fontFamily: 'var(--font-mono)' }}>{selectedMudraPreview.mantra}</span>
              </p>
              <p style={{ fontSize: '0.7rem', color: 'var(--white-soft)', lineHeight: 1.4, margin: 0 }}>
                {selectedMudraPreview.description}
              </p>
            </div>

            {/* Pasos de Colocación */}
            <div style={{ 
              background: 'rgba(255,255,255,0.02)', 
              border: '1px solid var(--black-border)', 
              borderRadius: '12px', 
              padding: '12px' 
            }}>
              <p style={{ fontSize: '0.6rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '6px', textTransform: 'uppercase' }}>
                ⚙️ Colocación del Sello Físico
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {selectedMudraPreview.handSteps.map((step, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                    <span style={{ 
                      fontSize: '0.62rem', 
                      fontFamily: 'var(--font-mono)', 
                      fontWeight: 900, 
                      color: selectedMudraPreview.color, 
                      background: `${selectedMudraPreview.color}15`, 
                      width: '16px', 
                      height: '16px', 
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}>
                      {idx + 1}
                    </span>
                    <p style={{ fontSize: '0.65rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.35 }}>
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Info de Respiración */}
            {selectedMudraPreview.breathPattern && (
              <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(212,168,83,0.03)', border: '1px solid rgba(212,168,83,0.1)', borderRadius: '12px', padding: '8px 12px' }}>
                <div>
                  <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Patrón de Respiración</span>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--gold-mid)' }}>{selectedMudraPreview.breathPattern.name}</span>
                </div>
                <div style={{ textTransform: 'uppercase', textAlign: 'right' }}>
                  <span style={{ fontSize: '0.5rem', color: 'var(--white-dim)', display: 'block', textTransform: 'uppercase' }}>Flujo (I-H-E-H)</span>
                  <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--white-soft)' }}>
                    {selectedMudraPreview.breathPattern.inhale}-{selectedMudraPreview.breathPattern.hold || 0}-{selectedMudraPreview.breathPattern.exhale}-{selectedMudraPreview.breathPattern.holdEmpty || 0}
                  </span>
                </div>
              </div>
            )}

            {/* 📖 Profundiza en este Chakra — Expandible */}
            {selectedMudraPreview.chakraInfo && (
              <div>
                <button
                  onClick={() => setShowDeepDive(!showDeepDive)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: `${selectedMudraPreview.color}06`,
                    border: `1px solid ${selectedMudraPreview.color}22`,
                    borderRadius: '12px',
                    padding: '10px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.25s'
                  }}
                >
                  <span style={{ fontSize: '0.58rem', fontWeight: 800, color: selectedMudraPreview.color, letterSpacing: '0.06em' }}>
                    📖 PROFUNDIZA EN ESTE CHAKRA
                  </span>
                  {showDeepDive ? <ChevronUp size={14} color={selectedMudraPreview.color} /> : <ChevronDown size={14} color={selectedMudraPreview.color} />}
                </button>

                {showDeepDive && (
                  <div className="animate-fadeIn" style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    
                    {/* Ubicación y Descripción del Chakra */}
                    <div style={{
                      background: 'rgba(255,255,255,0.015)',
                      border: '1px solid var(--black-border)',
                      borderRadius: '12px',
                      padding: '12px'
                    }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '0.9rem' }}>{selectedMudraPreview.icon}</span>
                        <div>
                          <p style={{ fontSize: '0.58rem', fontWeight: 900, color: selectedMudraPreview.color, letterSpacing: '0.05em', margin: 0, textTransform: 'uppercase' }}>
                            Chakra {selectedMudraPreview.chakra}
                          </p>
                          <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', margin: 0 }}>
                            📍 {selectedMudraPreview.chakraInfo.location}
                          </p>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.62rem', color: 'var(--white-soft)', lineHeight: 1.4, margin: 0 }}>
                        {selectedMudraPreview.chakraInfo.governs}
                      </p>
                    </div>

                    {/* Señales de Desequilibrio */}
                    <div style={{
                      background: 'rgba(255,255,255,0.015)',
                      border: '1px solid var(--black-border)',
                      borderRadius: '12px',
                      padding: '12px'
                    }}>
                      <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '8px', textTransform: 'uppercase' }}>
                        ⚠️ Señales de Desequilibrio
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {selectedMudraPreview.chakraInfo.imbalanceSigns.map((sign, idx) => (
                          <span key={idx} style={{
                            fontSize: '0.55rem',
                            color: selectedMudraPreview.color,
                            background: `${selectedMudraPreview.color}10`,
                            border: `1px solid ${selectedMudraPreview.color}25`,
                            borderRadius: '6px',
                            padding: '3px 8px',
                            fontWeight: 600
                          }}>
                            {sign}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Se bloquea con... */}
                    {selectedMudraPreview.chakraInfo.blockedBy && (
                      <div style={{
                        background: `${selectedMudraPreview.color}08`,
                        border: `1px solid ${selectedMudraPreview.color}20`,
                        borderRadius: '12px',
                        padding: '12px',
                        textAlign: 'center'
                      }}>
                        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '4px', textTransform: 'uppercase' }}>
                          🔒 {activeLang.startsWith('en') ? 'BLOCKED BY' : 'SE BLOQUEA CON'}
                        </p>
                        <p style={{ fontSize: '0.85rem', fontWeight: 900, color: selectedMudraPreview.color, margin: 0 }}>
                          {selectedMudraPreview.chakraInfo.blockedBy}
                        </p>
                      </div>
                    )}

                    {/* Bloqueo Físico */}
                    {selectedMudraPreview.chakraInfo.blockPhysical && (
                      <div style={{
                        background: 'rgba(255,255,255,0.015)',
                        border: '1px solid var(--black-border)',
                        borderRadius: '12px',
                        padding: '12px'
                      }}>
                        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '8px', textTransform: 'uppercase' }}>
                          🩺 {activeLang.startsWith('en') ? 'PHYSICAL SIGNS' : 'SEÑALES FÍSICAS'}
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {selectedMudraPreview.chakraInfo.blockPhysical.map((s, i) => (
                            <p key={i} style={{ fontSize: '0.58rem', color: 'var(--white-soft)', margin: 0, paddingLeft: '8px', borderLeft: `2px solid ${selectedMudraPreview.color}40` }}>
                              {s}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bloqueo Emocional */}
                    {selectedMudraPreview.chakraInfo.blockEmotional && (
                      <div style={{
                        background: 'rgba(255,255,255,0.015)',
                        border: '1px solid var(--black-border)',
                        borderRadius: '12px',
                        padding: '12px'
                      }}>
                        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '8px', textTransform: 'uppercase' }}>
                          💔 {activeLang.startsWith('en') ? 'EMOTIONAL SIGNS' : 'SEÑALES EMOCIONALES'}
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {selectedMudraPreview.chakraInfo.blockEmotional.map((s, i) => (
                            <p key={i} style={{ fontSize: '0.58rem', color: 'var(--white-soft)', margin: 0, paddingLeft: '8px', borderLeft: `2px solid ${selectedMudraPreview.color}40` }}>
                              {s}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Señal de Equilibrio */}
                    {selectedMudraPreview.chakraInfo.balanceSign && (
                      <div style={{
                        background: 'rgba(34,197,94,0.06)',
                        border: '1px solid rgba(34,197,94,0.2)',
                        borderRadius: '12px',
                        padding: '12px'
                      }}>
                        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'rgba(34,197,94,0.7)', letterSpacing: '0.05em', marginBottom: '4px', textTransform: 'uppercase' }}>
                          ✅ {activeLang.startsWith('en') ? 'BALANCED STATE' : 'ESTADO EQUILIBRADO'}
                        </p>
                        <p style={{ fontSize: '0.62rem', color: 'var(--white-soft)', lineHeight: 1.4, margin: 0, fontStyle: 'italic' }}>
                          {selectedMudraPreview.chakraInfo.balanceSign}
                        </p>
                      </div>
                    )}

                    {/* Mudras Alternativos */}
                    {selectedMudraPreview.alternativeMudras && selectedMudraPreview.alternativeMudras.length > 0 && (
                      <div style={{
                        background: 'rgba(255,255,255,0.015)',
                        border: '1px solid var(--black-border)',
                        borderRadius: '12px',
                        padding: '12px'
                      }}>
                        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '10px', textTransform: 'uppercase' }}>
                          🔄 Mudras Alternativos para este Chakra
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {selectedMudraPreview.alternativeMudras.map((alt, idx) => (
                            <div key={idx} style={{
                              background: `${selectedMudraPreview.color}06`,
                              border: `1px solid ${selectedMudraPreview.color}18`,
                              borderRadius: '10px',
                              padding: '10px'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <p style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--white-soft)', margin: 0 }}>
                                  {alt.name}
                                </p>
                                <span style={{ fontSize: '0.48rem', color: 'var(--white-dim)', background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                                  ⏱ {alt.duration}
                                </span>
                              </div>
                              <p style={{ fontSize: '0.58rem', color: selectedMudraPreview.color, fontWeight: 600, margin: '0 0 6px 0', lineHeight: 1.3 }}>
                                {alt.benefit}
                              </p>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {alt.steps.map((step, sIdx) => (
                                  <div key={sIdx} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                                    <span style={{
                                      fontSize: '0.52rem', fontFamily: 'var(--font-mono)', fontWeight: 900,
                                      color: selectedMudraPreview.color, background: `${selectedMudraPreview.color}12`,
                                      width: '14px', height: '14px', borderRadius: '3px',
                                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                                      flexShrink: 0, marginTop: '1px'
                                    }}>
                                      {sIdx + 1}
                                    </span>
                                    <p style={{ fontSize: '0.56rem', color: 'var(--white-soft)', margin: 0, lineHeight: 1.35 }}>
                                      {step}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Botones de Acción */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '2px' }}>
              <button 
                onClick={() => {
                  loadTechnique(selectedMudraPreview);
                  setSelectedMudraPreview(null);
                  setShowDeepDive(false);
                }}
                className="btn-gold card-glow"
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  fontSize: '0.76rem', 
                  fontWeight: 900, 
                  letterSpacing: '0.04em',
                  background: 'var(--gold-gradient)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                🔮 COMENZAR MEDITACIÓN GUIADA
              </button>
              <button 
                onClick={() => { setSelectedMudraPreview(null); setShowDeepDive(false); }}
                className="btn-ghost"
                style={{ 
                  width: '100%', 
                  padding: '8px', 
                  fontSize: '0.68rem', 
                  fontWeight: 800,
                  color: 'var(--white-soft)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  background: 'rgba(255,255,255,0.01)'
                }}
              >
                VOLVER AL ARSENAL
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE: PORTAL DE SINCRONICIDAD Y NÚMEROS REPETIDOS (11:11)
// ─────────────────────────────────────────────────────────────────────────────
function SincroniaView({ lang, hideHeader = false }) {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const [synchList, setSynchList] = useLocalStorage('rtg_synchronies', []);
  const [selectedNum, setSelectedNum] = useState("111");
  const [calibratedCard, setCalibratedCard] = useState(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [activeExplain, setActiveExplain] = useState("111");
  const [showInfo, setShowInfo] = useState(false);

  // Estados del Transmutador de Sincronicidad
  const [showTransmuteModal, setShowTransmuteModal] = useState(false);
  const [transmuteNum, setTransmuteNum] = useState("111");
  const [transmuteStep, setTransmuteStep] = useState(1); // 1: Emotion, 2: Breathing, 3: Decree/Action, 4: Success
  const transmuteCardRef = useRef(null);
  useEffect(() => {
    if (transmuteCardRef.current) {
      transmuteCardRef.current.scrollTop = 0;
    }
  }, [transmuteStep]);

  // Estados de respiración en transmutación
  const [tBreathPhase, setTBreathPhase] = useState("idle"); // idle -> inhale -> hold -> exhale
  const [tBreathSecs, setTBreathSecs] = useState(4);
  const [tBreathCycles, setTBreathCycles] = useState(0);

  // Estados de la Cámara de Manifestación Soberana
  const [visionText, setVisionText] = useLocalStorage('rtg_manifest_vision', '');
  const [manCheck1, setManCheck1] = useLocalStorage('rtg_man_check_1', false);
  const [manCheck2, setManCheck2] = useLocalStorage('rtg_man_check_2', false);
  const [manCheck3, setManCheck3] = useLocalStorage('rtg_man_check_3', false);
  const [manCheck4, setManCheck4] = useLocalStorage('rtg_man_check_4', false);

  const manProgress = Math.round(((manCheck1 ? 1 : 0) + (manCheck2 ? 1 : 0) + (manCheck3 ? 1 : 0) + (manCheck4 ? 1 : 0)) / 4 * 100);

  // ── ESTADOS DEL RITUAL MÉTODO 369 ──
  const [afirmacion369, setAfirmacion369] = useLocalStorage('rtg_369_afirmacion', '');
  const [currentDay369, setCurrentDay369] = useLocalStorage('rtg_369_current_day', 1);
  const [checks369, setChecks369] = useLocalStorage('rtg_369_checks', { morning: 0, afternoon: 0, evening: 0 });
  const [completed369, setCompleted369] = useLocalStorage('rtg_369_completed', false);

  const handleAddCheck369 = (period, max) => {
    setChecks369(prev => {
      const nextVal = Math.min(max, (prev[period] || 0) + 1);
      return { ...prev, [period]: nextVal };
    });
    const haptic = useRTGStore.getState().haptic;
    if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }
  };

  const handleNextDay369 = () => {
    if (checks369.morning >= 3 && checks369.afternoon >= 6 && checks369.evening >= 9) {
      if (currentDay369 >= 21) {
        setCompleted369(true);
      } else {
        setCurrentDay369(prev => prev + 1);
      }
      setChecks369({ morning: 0, afternoon: 0, evening: 0 });
      const haptic = useRTGStore.getState().haptic;
      if (haptic && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
    }
  };

  const handleReset369 = () => {
    if (window.confirm(lang.startsWith('en') ? 'Are you sure you want to reset the 369 Ritual?' : '¿Estás seguro de que deseas reiniciar el Ritual 369?')) {
      setAfirmacion369('');
      setCurrentDay369(1);
      setChecks369({ morning: 0, afternoon: 0, evening: 0 });
      setCompleted369(false);
    }
  };

  // Refs de Audio y Temporizador
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const tTimerRef = useRef(null);

  const MEANINGS = lang.startsWith('en') ? {
    "111": { 
      title: "111 / 11:11 — Focus & Coherence Portal", 
      meaning: "Your Reticular Activating System (SARA) has successfully filtered the noise of the outside world and aligned with your main purpose. You are in absolute coherence. Do not overthink, initiate massive action on your highest impact mission right now.",
      action: "Block 25 minutes of Deep Work in absolute silence.",
      decree: "I transmute distraction into absolute focus. I choose to act with determination and without hesitation."
    },
    "222": { 
      title: "222 — Duality, Patience & Financial Foundation", 
      meaning: "You are sowing the bases of your Capital Empire. This number reminds you that every sowing process takes time. Silent consistency and invisible discipline will bear massive fruits in the long run.",
      action: "Review your Babylon Plan and validate that you are setting aside your sacred 10%.",
      decree: "I transmute impatience into unwavering faith. I trust the seeds sown and act with consistency."
    },
    "333": { 
      title: "333 — Bioenergetic Triad Alignment", 
      meaning: "Force, mind, and body unified. You are operating with the engine at maximum capacity. You have the necessary vital energy to break through any obstacle trying to drain you today. Conquer!",
      action: "Do 20 deep squats or 1 Kundalini breathing cycle to circulate your energy.",
      decree: "I transmute lethargy into pure vitality. I channel my life force into the creation of my legacy."
    },
    "444": { 
      title: "444 — Stoic Foundation", 
      meaning: "Your bases are solid as iron. Winds, criticisms, or external storms cannot shake you because your daily habits are stable in local. Keep your guard up and defend your streak.",
      action: "Complete the most difficult pending habit on your list today.",
      decree: "I transmute weakness into stoic foundations. I keep my guard up and strengthen my character."
    },
    "555": { 
      title: "555 — Transmutation & Imminent Evolution", 
      meaning: "The friction or chaos you are currently experiencing is not destructive; it is your energy rearranging to propel you into your next phase as the GOAT. Adapt to change, lead your destiny, and do not look back.",
      action: "Write down 1 learning derived from the last friction you experienced today.",
      decree: "I transmute resistance to change into bold evolution. I embrace chaos as a catalyst for my greatness."
    },
    "777": { 
      title: "777 — Sovereign Frequency & Resonance", 
      meaning: "You are in perfect resonance with your divine and earthly purpose. You act with honor, ethics, and tireless discipline. The universe conspires in favor of sovereigns who do not give up.",
      action: "Spend 2 minutes meditating in silence and thanking your active streak.",
      decree: "I transmute doubt into sovereign resonance. I know the universe conspires in favor of my discipline."
    },
    "888": { 
      title: "888 — Abundance Flow & Active Empire", 
      meaning: "The energy of infinite abundance is manifesting in your Capital Empire. The laws of value creation and the Babylon Plan are operating in your favor. Give massive value to the world and wealth will flow.",
      action: "Think of 1 additional service or value you can bring to your clients or team today.",
      decree: "I transmute scarcity into unlimited abundance. I offer massive value and claim my prosperity."
    },
    "999": { 
      title: "999 — Ritual Closure & Transcendence", 
      meaning: "Imminent cycle closure. A past stage of complacency or mediocrity must end to make way for your rebirth as the ultimate GOAT. Release what no longer serves and claim your new level.",
      action: "Delete or cross out one obsolete task that is draining your energy.",
      decree: "I transmute attachment into absolute transcendence. I release the past and claim my new level of sovereignty."
    }
  } : {
    "111": { 
      title: "111 / 11:11 — Portal de Enfoque y Coherencia", 
      meaning: "Tu Sistema de Activación Reticular (SARA) ha filtrado con éxito el ruido del mundo exterior y se ha alineado con tu propósito principal. Estás en coherencia absoluta. No pienses de más, inicia acción masiva sobre tu misión de mayor impacto ahora mismo.",
      action: "Bloquea 25 minutos de Deep Work en silencio absoluto.",
      decree: "Transmuto la dispersión en foco absoluto. Elijo actuar con determinación y sin vacilación."
    },
    "222": { 
      title: "222 — Dualidad, Paciencia y Cimiento Financiero", 
      meaning: "Estás sembrando las bases de tu Imperio Capital. Este número te recuerda que todo proceso de siembra toma tiempo. La consistencia silenciosa y la disciplina invisible darán frutos masivos a largo plazo.",
      action: "Revisa tu Plan Babilonia y valida que estés apartando tu 10% sagrado.",
      decree: "Transmuto la impaciencia en fe inquebrantable. Confío en las semillas sembradas y actúo con consistencia."
    },
    "333": { 
      title: "333 — Alineación de la Triada Bioenergética", 
      meaning: "Fuerza, mente y cuerpo unificados. Estás operando con el motor a máxima capacidad. Tienes la energía vital necesaria para romper cualquier obstáculo que intente drenarte hoy. ¡Conquista!",
      action: "Haz 20 sentadillas profundas o 1 ciclo de respiración Kundalini para circular tu energía.",
      decree: "Transmuto el letargo en vitalidad pura. Canalizo mi fuerza vital en la creación de mi legado."
    },
    "444": { 
      title: "444 — Cimiento y Fundación Estoica", 
      meaning: "Tus bases son sólidas como el hierro. Los vientos, críticas o tormentas externas no pueden sacudirte porque tus hábitos diarios están estables en local. Mantén la guardia en alto y defiende tu racha.",
      action: "Completa el hábito más difícil de tu lista que tengas pendiente hoy.",
      decree: "Transmuto la debilidad en cimientos estoicos. Mantengo la guardia alta y fortalezco mi carácter."
    },
    "555": { 
      title: "555 — Transmutación y Evolución Inminente", 
      meaning: "La fricción o el caos que experimentas actualmente no es destructivo; es tu energía reordenándose para impulsarte a tu siguiente fase como el GOAT. Adáptate al cambio, lidera tu destino y no mires atrás.",
      action: "Escribe 1 aprendizaje derivado de la última fricción que viviste hoy.",
      decree: "Transmuto la resistencia al cambio en evolución audaz. Abrazo el caos como catalizador de mi grandeza."
    },
    "777": { 
      title: "777 — Frecuencia y Resonancia Soberana", 
      meaning: "Estás en resonancia perfecta con tu propósito divino y terrenal. Actúas con honor, ética y disciplina incansable. El universo conspira en favor de los soberanos que no se rinden.",
      action: "Dedica 2 minutos a meditar en silencio y agradecer tu racha activa.",
      decree: "Transmuto la duda en resonancia soberana. Sé que el universo conspira en favor de mi disciplina."
    },
    "888": { 
      title: "888 — Flujo de Abundancia e Imperio Activo", 
      meaning: "La energía de la abundancia infinita se está manifestando en tu Imperio Capital. Las leyes de la creación de valor y del Plan Babilonia están operando en tu favor. Da valor masivo al mundo y la riqueza fluirá.",
      action: "Piensa en 1 servicio o valor adicional que puedas aportar hoy a tus clientes o equipo.",
      decree: "Transmuto la escasez en abundancia ilimitada. Ofrezco valor masivo y reclamo mi prosperidad."
    },
    "999": { 
      title: "999 — Clausura Ritual y Trascendencia", 
      meaning: "Cierre de ciclo inminente. Una vieja etapa de complacencia o mediocridad debe terminar para dar paso a tu renacimiento como el GOAT definitivo. Suelta lo que ya no sirve y asume tu nuevo nivel.",
      action: "Borra o tacha una tarea obsoleta que te esté quitando energía.",
      decree: "Transmuto el apego en trascendencia absoluta. Suelto el pasado y asumo mi nuevo nivel de soberanía."
    }
  };

  const startTone = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      stopTone();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(136.1, ctx.currentTime); // Frecuencia de calibración vagal/sincrónica
      gain.gain.setValueAtTime(0.04, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
    } catch(e) {}
  };

  const stopTone = () => {
    if (oscRef.current) {
      try { oscRef.current.stop(); } catch(e){}
      oscRef.current = null;
    }
  };

  const handleStartTransmute = (num) => {
    setTransmuteNum(num);
    setTransmuteStep(1);
    setTransmuteEmotion("");
    setTransmuteDecree(MEANINGS[num].decree || "");
    setTransmuteAction(MEANINGS[num].action || "");
    setTBreathPhase("idle");
    setTBreathCycles(0);
    setShowTransmuteModal(true);
  };

  const handleNextToBreath = () => {
    if (!transmuteEmotion.trim()) {
      alert("Por favor, describe la resistencia o miedo antes de continuar.");
      return;
    }
    setTransmuteStep(2);
    startTBreath();
  };

  const startTBreath = () => {
    setTBreathPhase("inhale");
    setTBreathSecs(4);
    setTBreathCycles(0);
    startTone();

    let count = 4;
    let cycles = 0;
    let phase = 'inhale';

    if (tTimerRef.current) clearInterval(tTimerRef.current);

    tTimerRef.current = setInterval(() => {
      count--;
      if (count <= 0) {
        if (phase === 'inhale') {
          phase = 'hold';
          count = 4;
        } else if (phase === 'hold') {
          phase = 'exhale';
          count = 4;
        } else if (phase === 'exhale') {
          cycles++;
          setTBreathCycles(cycles);
          if (cycles >= 3) {
            clearInterval(tTimerRef.current);
            stopTone();
            setTransmuteStep(3);
            return;
          }
          phase = 'inhale';
          count = 4;
        }
      }
      setTBreathPhase(phase);
      setTBreathSecs(count);
    }, 1000);
  };

  const handleFinishTransmutation = (e) => {
    e.preventDefault();
    if (!transmuteAction.trim() || !transmuteDecree.trim()) return;

    const now = new Date();
    const timestamp = now.toLocaleTimeString('es-CO', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', hour12: true });
    const dateStr = now.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();

    const entry = {
      id: Date.now(),
      num: transmuteNum,
      title: MEANINGS[transmuteNum].title,
      action: transmuteAction.trim(),
      contextEmotional: transmuteEmotion.trim(),
      transmutationDecree: transmuteDecree.trim(),
      timestamp,
      dateStr
    };

    setSynchList(prev => [entry, ...prev]);
    setTransmuteStep(4);
  };

  const handleDeleteSpotting = (id) => {
    setSynchList(prev => prev.filter(s => s.id !== id));
  };

  const handleCalibrateNow = () => {
    setIsCalibrating(true);
    setCalibratedCard(null);
    setTimeout(() => {
      const keys = Object.keys(MEANINGS);
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      setCalibratedCard({
        num: randomKey,
        ...MEANINGS[randomKey]
      });
      setIsCalibrating(false);
    }, 1200);
  };

  useEffect(() => {
    return () => {
      clearInterval(tTimerRef.current);
      stopTone();
    };
  }, []);

  return (
    <div className="animate-fadeUp" style={{ width: '100%' }}>
      {/* HEADER */}
      {!hideHeader && (
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <h3 
            className="display-lg" 
            onClick={() => setShowInfo(true)}
            style={{ color: 'var(--gold-light)', marginBottom: '4px', cursor: 'pointer' }}
            title={lang.startsWith('en') ? 'Click for info' : 'Clic para info'}
          >
            {lang.startsWith('en') ? 'Synchronicity Log ✨' : 'Bitácora de Sincronía ✨'}
          </h3>
          <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', letterSpacing: '0.15em' }}>
            {lang.startsWith('en') ? 'PORTAL 11:11 & SOVEREIGN MANIFESTATION' : 'PORTAL 11:11 & MANIFESTACIÓN SOBERANA'}
          </p>
        </div>
      )}

      {showInfo && createPortal(
        <div 
          onClick={(e) => e.target === e.currentTarget && setShowInfo(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999999,
            background: isLight ? 'rgba(245,239,235,0.92)' : 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px', animation: 'fadeIn 0.25s', boxSizing: 'border-box'
          }}
        >
          <div style={{
            background: isLight ? 'linear-gradient(135deg, #FFFFFF, #FAF6F0)' : 'var(--black-card)', border: '1.5px solid var(--gold-mid)',
            borderRadius: 'var(--radius-lg)', padding: '20px', maxWidth: '340px', width: '100%',
            maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box',
            textAlign: 'center', boxShadow: '0 10px 40px rgba(212,168,83,0.2)',
            display: 'flex', flexDirection: 'column', gap: '10px'
          }}>
            <div style={{ fontSize: '2.2rem', marginBottom: '2px' }}>✨</div>
            <h4 style={{ margin: 0, color: 'var(--gold-light)', fontSize: '1.05rem', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'Synchronicity Log' : 'Bitácora de Sincronía'}
            </h4>
            <p style={{ fontSize: '0.68rem', color: 'var(--white-dim)', fontStyle: 'italic', margin: 0 }}>
              {lang.startsWith('en') 
                ? 'Portal 11:11 & Sovereign Manifestation.' 
                : 'Portal 11:11 y Manifestación Soberana.'}
            </p>
            <div style={{ textAlign: 'left', fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.45, margin: '6px 0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Sovereign Chamber:' : 'Cámara Soberana:'}</strong> {lang.startsWith('en') ? 'Write your Empire vision in present tense. Program your SARA daily to focus on what matters.' : 'Escribe tu visión de Imperio en presente. Programa tu SARA diariamente para enfocarte en lo relevante.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Repetitive Signals:' : 'Señales Repetidas:'}</strong> {lang.startsWith('en') ? 'Log master numbers (111, 222, 777) and read instructions to align your focus.' : 'Registra números repetidos y lee directrices para alinear tu enfoque.'}</p>
              <p style={{ margin: 0 }}>⚡ <strong>{lang.startsWith('en') ? 'Emergency Calibrator:' : 'Calibrador de Emergencia:'}</strong> {lang.startsWith('en') ? 'When you lose focus, read a random signal to calibrate your mind instantly.' : 'Al perder el rumbo, lee una señal aleatoria para calibrar tu mente al instante.'}</p>
            </div>
            <button 
              onClick={() => setShowInfo(false)} 
              className="btn-gold card-glow"
              style={{
                width: '100%', padding: '10px', borderRadius: 'var(--radius-md)',
                background: 'var(--gold-gradient)', border: 'none', color: '#000',
                fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.1em', cursor: 'pointer'
              }}
            >
              {lang.startsWith('en') ? 'UNDERSTOOD' : 'ENTENDIDO'}
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* CÁMARA DE MANIFESTACIÓN SOBERANA (WIDGET INTERACTIVO) */}
      <div className="card-gold card-glow" style={{ padding: '20px', marginBottom: '20px', borderLeft: '4px solid var(--gold-mid)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span style={{ fontSize: '1.2rem' }}>⚜️</span>
          <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--white-soft)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 800 }}>
            {lang.startsWith('en') ? 'SOVEREIGN MANIFESTATION CHAMBER' : 'CÁMARA DE MANIFESTACIÓN SOBERANA'}
          </h4>
        </div>
        
        <p style={{ fontSize: '0.75rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '12px' }}>
          {lang.startsWith('en')
            ? 'Establish your Vision of the Empire to focus your '
            : 'Establece tu Visión de Imperio para enfocar tu '}
          <GlossaryTerm term="SARA" definition={lang.startsWith('en') ? 'Reticular Activating System. A neural filter that directs your focus toward what you program as relevant.' : 'Sistema de Activación Reticular Ascendente. Filtro neurológico que dirige tu atención hacia lo que programas como relevante.'}>SARA</GlossaryTerm>
          {lang.startsWith('en')
            ? '. Calibrate your energy and transmute friction to collapse timelines toward your success.'
            : '. Calibra tu energía y transmuta la fricción para colapsar las líneas temporales hacia tu éxito.'}
        </p>

        <div style={{
          background: 'rgba(212, 168, 83, 0.03)',
          borderLeft: '2px solid var(--gold-mid)',
          padding: '10px 14px',
          borderRadius: '0 8px 8px 0',
          marginBottom: '16px',
          fontSize: '0.7rem',
          color: 'var(--white-soft)',
          lineHeight: 1.45
        }}>
          <strong>💡 {lang.startsWith('en') ? 'THE LAW OF TRANSMUTATION:' : 'LA LEY DE TRANSMUTACIÓN:'}</strong>
          <p style={{ margin: '4px 0 0' }}>
            {lang.startsWith('en')
              ? 'Every time you see a repeating number, your reticular activation system ('
              : 'Cada vez que ves un número repetido, tu '}
            <GlossaryTerm term="SARA" definition={lang.startsWith('en') ? 'Reticular Activating System. A neural filter that directs your focus toward what you program as relevant.' : 'Sistema de Activación Reticular Ascendente. Filtro neurológico que dirige tu atención hacia lo que programas como relevante.'}>SARA</GlossaryTerm>
            {lang.startsWith('en')
              ? ') has filtered it as a signal. The RTG protocol requires you to recognize the low emotion or friction accompanying you in that instant, and immediately transmute it with high-value action and a sovereign decree.'
              : ' lo ha filtrado como señal. El protocolo RTG te pide reconocer primero qué fricción o emoción baja te acompaña en ese instante, para transmutarla con una acción de alto valor y un decreto soberano.'}
          </p>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <textarea
            value={visionText}
            onChange={e => setVisionText(e.target.value)}
            placeholder={lang.startsWith('en') ? 'Write your Vision of the Empire in present tense (e.g. I am a free financial sovereign who...' : 'Escribe tu Visión de Imperio en tiempo presente (Ej: Yo soy un soberano financiero libre que...'}
            className="input-luxury"
            rows={3}
            style={{ 
              fontSize: '0.78rem', 
              padding: '10px 12px', 
              resize: 'none', 
              background: 'rgba(5,5,7,0.5)',
              borderColor: 'rgba(212,168,83,0.2)'
            }}
          />
        </div>

        {/* Manifestation Checklist */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifySelf: 'space-between', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.65rem', color: 'var(--white-dim)', marginBottom: '4px' }}>
            <span>{lang.startsWith('en') ? 'Frequency Alignment:' : 'Alineación de Frecuencia:'}</span>
            <span style={{ color: 'var(--gold-mid)', fontWeight: 'bold' }}>{manProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'var(--black-border)', borderRadius: '2px', overflow: 'hidden', marginBottom: '8px' }}>
            <div style={{ width: `${manProgress}%`, height: '100%', background: 'var(--gold-gradient-h)', transition: 'width 0.4s ease' }} />
          </div>

          {[
            { checked: manCheck1, onChange: setManCheck1, label: lang.startsWith('en') ? "I have purified my mind with the Morning Chakra Ritual 🌀" : "He purificado mi mente con el Ritual Matutino de Chakras 🌀" },
            { checked: manCheck2, onChange: setManCheck2, label: lang.startsWith('en') ? "I have transmuted my resistance upon seeing a master number ⚡" : "He transmutado mi resistencia al ver un número maestro ⚡" },
            { checked: manCheck3, onChange: setManCheck3, label: lang.startsWith('en') ? "I have set aside my sacred 10% in my Capital Log 💰" : "He apartado mi 10% sagrado en mi Bitácora de Capital 💰" },
            { checked: manCheck4, onChange: setManCheck4, label: lang.startsWith('en') ? "I have closed my day with the Night Check-in 🌙" : "He cerrado mi jornada con el Check-in Nocturno 🌙" }
          ].map((item, idx) => (
            <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', color: item.checked ? 'var(--white-soft)' : 'var(--white-dim)', cursor: 'pointer', userSelect: 'none' }}>
              <input 
                type="checkbox" 
                checked={item.checked} 
                onChange={e => item.onChange(e.target.checked)}
                style={{ accentColor: 'var(--gold-mid)', width: '14px', height: '14px' }} 
              />
              <span style={{ textDecoration: item.checked ? 'line-through opacity 0.5' : 'none' }}>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* ─── RITUAL MÉTODO 369 ─── */}
      <div className="card-gold card-glow" style={{ padding: '20px', marginBottom: '20px', borderLeft: '4px solid var(--violet-elite)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>✨</span>
            <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--white-soft)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 800 }}>
              {lang.startsWith('en') ? 'THE 369 ALIGNMENT METHOD' : 'EL MÉTODO DE ALINEACIÓN 369'}
            </h4>
          </div>
          {afirmacion369 && (
            <button 
              onClick={handleReset369}
              style={{ background: 'none', border: 'none', color: 'var(--red-alert)', fontSize: '0.62rem', cursor: 'pointer', textTransform: 'uppercase', fontWeight: 900, letterSpacing: '0.05em' }}
            >
              [{lang.startsWith('en') ? 'Reset' : 'Reiniciar'}]
            </button>
          )}
        </div>

        {!afirmacion369 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ fontSize: '0.72rem', color: 'var(--white-dim)', lineHeight: 1.45 }}>
              {lang.startsWith('en') 
                ? 'Consists of writing the same affirmation 3 times in the morning, 6 in the afternoon, and 9 at night, for 21 days, keeping your attention on a single purpose.'
                : 'Consiste en escribir la misma afirmación 3 veces por la mañana, 6 por la tarde y 9 por la noche, durante 21 días, manteniendo la atención en un solo propósito.'}
            </p>
            <textarea
              placeholder={lang.startsWith('en') ? 'Define your single purpose/affirmation (e.g., I live with peace, clarity, and abundance)' : 'Define tu afirmación o propósito único (Ej: Agradezco las oportunidades que llegan a mi vida y avanzo con confianza)'}
              className="input-luxury"
              rows={2}
              style={{ fontSize: '0.75rem', padding: '10px', background: 'rgba(5,5,7,0.5)', borderColor: 'rgba(167,139,250,0.2)', width: '100%', boxSizing: 'border-box' }}
              onKeyDown={e => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  setAfirmacion369(e.target.value.trim());
                  setCurrentDay369(1);
                  setChecks369({ morning: 0, afternoon: 0, evening: 0 });
                  setCompleted369(false);
                }
              }}
            />
            <button 
              onClick={(e) => {
                const textarea = e.currentTarget.previousSibling;
                const val = textarea.value.trim();
                if (val) {
                  setAfirmacion369(val);
                  setCurrentDay369(1);
                  setChecks369({ morning: 0, afternoon: 0, evening: 0 });
                  setCompleted369(false);
                }
              }}
              className="btn-gold" 
              style={{ padding: '10px', fontSize: '0.72rem', fontWeight: 900 }}
            >
              {lang.startsWith('en') ? 'ESTABLISH PURPOSE' : 'ESTABLECER PROPÓSITO'}
            </button>
          </div>
        ) : completed369 ? (
          <div style={{ textAlign: 'center', padding: '14px 0' }}>
            <span style={{ fontSize: '2.5rem' }}>🔥</span>
            <h5 style={{ color: 'var(--gold-mid)', fontSize: '0.9rem', fontWeight: 900, margin: '10px 0 6px', textTransform: 'uppercase' }}>
              {lang.startsWith('en') ? 'PURPOSE COLLAPSED!' : '¡PROPÓSITO COLAPSADO!'}
            </h5>
            <p style={{ fontSize: '0.75rem', color: 'var(--white-soft)', fontStyle: 'italic', marginBottom: '14px' }}>
              "{afirmacion369}"
            </p>
            <p style={{ fontSize: '0.7rem', color: 'var(--white-dim)', lineHeight: 1.45, marginBottom: '16px' }}>
              {lang.startsWith('en')
                ? 'You have completed the 21 days of absolute focus. Your SARA is now fully aligned.'
                : 'Has completado los 21 días de enfoque absoluto. Tu SARA ahora está completamente alineado.'}
            </p>
            <button onClick={handleReset369} className="btn-gold" style={{ padding: '8px 20px', fontSize: '0.72rem' }}>
              {lang.startsWith('en') ? 'START NEW RITUAL' : 'INICIAR NUEVO RITUAL'}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'rgba(167,139,250,0.02)', border: '1px solid rgba(167,139,250,0.15)', borderRadius: '12px', padding: '14px' }}>
              <span style={{ fontSize: '0.52rem', color: 'var(--violet-elite)', textTransform: 'uppercase', display: 'block', marginBottom: '4px', fontWeight: 800 }}>
                {lang.startsWith('en') ? 'MY SACRED PURPOSE' : 'MI PROPÓSITO SAGRADO'}
              </span>
              <p style={{ fontSize: '0.8rem', color: 'var(--white-soft)', fontWeight: 700, fontStyle: 'italic', lineHeight: '1.4' }}>
                "{afirmacion369}"
              </p>
            </div>

            {/* Barra de Progreso de 21 Días */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--white-dim)', marginBottom: '4px' }}>
                <span>{lang.startsWith('en') ? `Day ${currentDay369} of 21` : `Día ${currentDay369} de 21`}</span>
                <span style={{ color: 'var(--violet-elite)', fontWeight: 'bold' }}>{Math.round((currentDay369 - 1) / 21 * 100)}%</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'var(--black-border)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${(currentDay369 - 1) / 21 * 100}%`, height: '100%', background: 'linear-gradient(to right, var(--violet-elite), #C084FC)', transition: 'width 0.4s ease' }} />
              </div>
            </div>

            {/* Sesiones del Día */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {/* Mañana (3) */}
              <div style={{ background: 'var(--black-void)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '0.8rem', marginBottom: '2px' }}>🌅</span>
                <span style={{ display: 'block', fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '6px' }}>
                  {lang.startsWith('en') ? 'Morning' : 'Mañana'}
                </span>
                <div style={{ fontSize: '0.85rem', fontWeight: 900, color: checks369.morning >= 3 ? 'var(--green-ok)' : 'var(--white-soft)', marginBottom: '8px' }}>
                  {checks369.morning}/3
                </div>
                <button
                  onClick={() => handleAddCheck369('morning', 3)}
                  disabled={checks369.morning >= 3}
                  className="btn-tab"
                  style={{ width: '100%', padding: '6px', fontSize: '0.62rem', background: checks369.morning >= 3 ? 'rgba(110,231,183,0.06)' : 'rgba(255,255,255,0.02)', borderColor: checks369.morning >= 3 ? '#6EE7B7' : 'var(--black-border)' }}
                >
                  {checks369.morning >= 3 ? '✓' : '+1'}
                </button>
              </div>

              {/* Tarde (6) */}
              <div style={{ background: 'var(--black-void)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '0.8rem', marginBottom: '2px' }}>☀️</span>
                <span style={{ display: 'block', fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '6px' }}>
                  {lang.startsWith('en') ? 'Afternoon' : 'Tarde'}
                </span>
                <div style={{ fontSize: '0.85rem', fontWeight: 900, color: checks369.afternoon >= 6 ? 'var(--green-ok)' : 'var(--white-soft)', marginBottom: '8px' }}>
                  {checks369.afternoon}/6
                </div>
                <button
                  onClick={() => handleAddCheck369('afternoon', 6)}
                  disabled={checks369.afternoon >= 6}
                  className="btn-tab"
                  style={{ width: '100%', padding: '6px', fontSize: '0.62rem', background: checks369.afternoon >= 6 ? 'rgba(110,231,183,0.06)' : 'rgba(255,255,255,0.02)', borderColor: checks369.afternoon >= 6 ? '#6EE7B7' : 'var(--black-border)' }}
                >
                  {checks369.afternoon >= 6 ? '✓' : '+1'}
                </button>
              </div>

              {/* Noche (9) */}
              <div style={{ background: 'var(--black-void)', border: '1px solid var(--black-border)', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '0.8rem', marginBottom: '2px' }}>🌙</span>
                <span style={{ display: 'block', fontSize: '0.52rem', color: 'var(--white-dim)', textTransform: 'uppercase', fontWeight: 800, marginBottom: '6px' }}>
                  {lang.startsWith('en') ? 'Evening' : 'Noche'}
                </span>
                <div style={{ fontSize: '0.85rem', fontWeight: 900, color: checks369.evening >= 9 ? 'var(--green-ok)' : 'var(--white-soft)', marginBottom: '8px' }}>
                  {checks369.evening}/9
                </div>
                <button
                  onClick={() => handleAddCheck369('evening', 9)}
                  disabled={checks369.evening >= 9}
                  className="btn-tab"
                  style={{ width: '100%', padding: '6px', fontSize: '0.62rem', background: checks369.evening >= 9 ? 'rgba(110,231,183,0.06)' : 'rgba(255,255,255,0.02)', borderColor: checks369.evening >= 9 ? '#6EE7B7' : 'var(--black-border)' }}
                >
                  {checks369.evening >= 9 ? '✓' : '+1'}
                </button>
              </div>
            </div>

            {/* Acción de Completar Día */}
            {checks369.morning >= 3 && checks369.afternoon >= 6 && checks369.evening >= 9 && (
              <button
                onClick={handleNextDay369}
                className="btn-gold animate-glowPulse"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 900,
                  background: 'linear-gradient(135deg, var(--violet-elite) 0%, #C084FC 100%)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  boxShadow: '0 4px 15px rgba(167,139,250,0.3)'
                }}
              >
                {lang.startsWith('en') ? `✓ COMPLETE DAY ${currentDay369} & ADVANCE` : `✓ COMPLETAR DÍA ${currentDay369} Y AVANZAR`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* REGISTRO TÁCTICO DE AVISTAMIENTOS CON TRANSMUTACIÓN */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '16px', padding: '18px', marginBottom: '20px' }}>
        <p style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '12px', textAlign: 'center' }}>
          {lang.startsWith('en') ? '📝 REGISTER NEW NUMBER ALIGNMENT' : '📝 REGISTRAR NUEVA ALINEACIÓN DE NÚMERO'}
        </p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select 
            value={selectedNum} 
            onChange={e => setSelectedNum(e.target.value)}
            className="input-luxury"
            style={{ flex: 1, padding: '10px', height: '44px', background: 'var(--black-void)', color: '#fff', fontSize: '0.82rem' }}
          >
            <option value="111">{lang.startsWith('en') ? '111 / 11:11 — Focus Portal' : '111 / 11:11 — Portal Enfoque'}</option>
            <option value="222">{lang.startsWith('en') ? '222 — Empire & Sowing' : '222 — Imperio & Siembra'}</option>
            <option value="333">{lang.startsWith('en') ? '333 — Trinitarian Coherence' : '333 — Coherencia Trinitaria'}</option>
            <option value="444">{lang.startsWith('en') ? '444 — Stoic Foundation' : '444 — Cimiento Estoico'}</option>
            <option value="555">{lang.startsWith('en') ? '555 — Transmutation' : '555 — Transmutación'}</option>
            <option value="777">{lang.startsWith('en') ? '777 — GOAT Legend' : '777 — Leyenda GOAT'}</option>
            <option value="888">{lang.startsWith('en') ? '888 — Abundance Flow' : '888 — Flujo Abundancia'}</option>
            <option value="999">{lang.startsWith('en') ? '999 — Cycle Closure' : '999 — Clausura de Ciclo'}</option>
          </select>
          <button 
            type="button" 
            onClick={() => handleStartTransmute(selectedNum)}
            className="btn-gold animate-glowPulse"
            style={{ padding: '0 16px', height: '44px', fontSize: '0.72rem', fontWeight: 900, whiteSpace: 'nowrap' }}
          >
            {lang.startsWith('en') ? '🌀 TRANSMUTE' : '🌀 TRANSMUTAR'}
          </button>
        </div>
      </div>

      {/* CALIBRADOR DIRECTO DE CRISIS/ENFOQUE */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '16px', padding: '18px', textAlign: 'center', marginBottom: '20px' }}>
        <p style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '10px' }}>
          {lang.startsWith('en') ? '🎛️ EMERGENCY ATTENTION CALIBRATOR' : '🎛️ CALIBRADOR DE ATENCIÓN DE EMERGENCIA'}
        </p>
        <button 
          onClick={handleCalibrateNow} 
          disabled={isCalibrating}
          className="btn-gold"
          style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 750 }}
        >
          {isCalibrating 
            ? (lang.startsWith('en') ? "💥 CALIBRATING FREQUENCIES..." : "💥 CALIBRANDO FRECUENCIAS...") 
            : (lang.startsWith('en') ? "✨ READ RANDOM SIGNAL NOW" : "✨ LEER SEÑAL ALEATORIA AHORA")}
        </button>

        {calibratedCard && (
          <div className="animate-fadeUp" style={{ marginTop: '16px', background: 'rgba(212,168,83,0.04)', border: '1px solid var(--gold-mid)', borderRadius: '12px', padding: '16px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifySelf: 'space-between', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--gold-mid)', fontFamily: 'var(--font-mono)' }}>{calibratedCard.num}</span>
              <button 
                onClick={() => handleStartTransmute(calibratedCard.num)}
                className="btn-gold"
                style={{ fontSize: '0.55rem', padding: '4px 10px', height: 'auto', borderRadius: '4px' }}
              >
                {lang.startsWith('en') ? 'Transmute' : 'Transmutar'}
              </button>
            </div>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>{calibratedCard.title}</h4>
            <p style={{ fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, marginBottom: '12px' }}>{calibratedCard.meaning}</p>
            <div style={{ padding: '10px 12px', background: 'rgba(56,189,248,0.05)', borderLeft: '3px solid #38BDF8', borderRadius: '6px', fontSize: '0.72rem', color: '#38BDF8', lineHeight: 1.4 }}>
              <strong>⚡ {lang.startsWith('en') ? 'DIRECTIVE:' : 'DIRECTRIZ:'}</strong> {calibratedCard.action}
            </div>
          </div>
        )}
      </div>

      {/* DICCIONARIO INTERACTIVO DE NÚMEROS REPETIDOS */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '16px', padding: '18px', marginBottom: '20px' }}>
        <p style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '14px', textAlign: 'center' }}>
          {lang.startsWith('en') ? '📖 SOVEREIGN ALIGNMENT DICTIONARY' : '📖 DICCIONARIO DE ALINEACIÓN SOBERANA'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {Object.keys(MEANINGS).map(num => {
            const isExp = activeExplain === num;
            const splitChar = lang.startsWith('en') ? " — " : " — ";
            return (
              <div key={num} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--black-border)', borderRadius: '10px', overflow: 'hidden' }}>
                <button 
                  type="button"
                  onClick={() => setActiveExplain(isExp ? null : num)}
                  style={{ width: '100%', padding: '12px 14px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                >
                  <span style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--gold-mid)', fontFamily: 'var(--font-mono)' }}>{num}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--white-soft)', fontWeight: 600 }}>{MEANINGS[num].title.includes(splitChar) ? MEANINGS[num].title.split(splitChar)[1] : MEANINGS[num].title}</span>
                  <span style={{ color: 'var(--white-dim)', fontSize: '0.8rem' }}>{isExp ? '▲' : '▼'}</span>
                </button>
                {isExp && (
                  <div className="animate-fadeIn" style={{ padding: '0 14px 14px', fontSize: '0.78rem', color: 'var(--white-dim)', lineHeight: 1.5, borderTop: '1px solid var(--black-border)', paddingTop: '10px' }}>
                    <p style={{ margin: '0 0 10px' }}>{MEANINGS[num].meaning}</p>
                    <div style={{ color: '#38BDF8', fontWeight: 700, marginBottom: '6px' }}>💡 DIRECTRIZ: {MEANINGS[num].action}</div>
                    <div style={{ color: 'var(--gold-mid)', fontWeight: 600, fontStyle: 'italic' }}>✍🏼 DECRETO SUGERIDO: "{MEANINGS[num].decree}"</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* BITÁCORA / HISTORIAL DE AVISTAMIENTOS */}
      <div style={{ background: 'var(--black-card)', border: '1px solid var(--black-border)', borderRadius: '16px', padding: '18px' }}>
        <p style={{ fontSize: '0.58rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.1em', marginBottom: '12px', textAlign: 'center' }}>📜 BITÁCORA HISTÓRICA DE SINCRONÍA</p>

        {synchList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--white-dim)' }}>
            <span style={{ fontSize: '1.5rem', opacity: 0.2 }}>✨</span>
            <p style={{ fontSize: '0.75rem', margin: '6px 0 0' }}>No se han registrado sincronías aún. Observa a tu alrededor y transmuta tu día.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
            {synchList.map(s => (
              <div key={s.id} style={{ display: 'flex', justifySelf: 'space-between', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', borderLeft: '3px solid var(--gold-mid)', borderBottom: '1px solid var(--black-border)' }}>
                <div style={{ flex: 1, minWidth: 0, paddingRight: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--gold-light)', fontFamily: 'var(--font-mono)' }}>{s.num}</span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--white-soft)', fontWeight: 600 }}>{s.title?.split(" — ")[1]}</span>
                  </div>
                  {s.contextEmotional && (
                    <p style={{ fontSize: '0.68rem', color: 'var(--red-alert)', margin: '0 0 2px', fontStyle: 'italic' }}>⚠️ Resistencia: {s.contextEmotional}</p>
                  )}
                  {s.transmutationDecree && (
                    <p style={{ fontSize: '0.68rem', color: 'var(--green-ok)', margin: '0 0 2px', fontWeight: 600 }}>✍🏼 Decreto: "{s.transmutationDecree}"</p>
                  )}
                  <p style={{ fontSize: '0.68rem', color: '#38BDF8', margin: '0 0 4px' }}>➔ Misión: {s.action}</p>
                  <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', margin: 0 }}>{s.dateStr} • {s.timestamp}</p>
                </div>
                <button 
                  onClick={() => handleDeleteSpotting(s.id)}
                  style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)', cursor: 'pointer', padding: '6px' }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── MODAL DEL PROCESO DE TRANSMUTACIÓN DE SINCRONÍA ── */}
      {showTransmuteModal && (
        <div className="animate-fadeIn" style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: theme === 'light' ? 'rgba(245, 239, 235, 0.96)' : 'rgba(5, 5, 7, 0.96)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div 
            ref={transmuteCardRef}
            style={{
              background: theme === 'light' ? 'linear-gradient(135deg, #FFFFFF, #FAF6F0)' : 'var(--black-card)',
              border: '2px solid var(--gold-mid)',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '440px',
              maxHeight: '85vh',
              overflowY: 'auto',
              width: '100%',
              boxShadow: '0 10px 40px rgba(212,168,83,0.15)',
              position: 'relative'
            }}
          >
            <button 
              onClick={() => { setShowTransmuteModal(false); stopTone(); clearInterval(tTimerRef.current); }}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--white-dim)', fontSize: '0.72rem', cursor: 'pointer', textTransform: 'uppercase' }}
            >
              {lang.startsWith('en') ? 'Close X' : 'Cerrar X'}
            </button>

            {/* PASO 1: CONFRONTACIÓN EMOCIONAL */}
            {transmuteStep === 1 && (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <span style={{ fontSize: '1.5rem' }}>⚡</span>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--white-soft)', margin: '4px 0 2px' }}>
                    {lang.startsWith('en') ? 'FREQUENCY CONFRONTATION' : 'CONFRONTACIÓN DE FRECUENCIA'}
                  </h3>
                  <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', letterSpacing: '0.05em' }}>
                    {lang.startsWith('en') ? `CAPTURE RESISTANCE AT PORTAL ${transmuteNum}` : `CAPTURA LA RESISTENCIA ANTE EL PORTAL ${transmuteNum}`}
                  </p>
                </div>
                
                <p style={{ fontSize: '0.75rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '14px' }}>
                  {lang.startsWith('en')
                    ? 'The universe places this number in front of you. To align your '
                    : 'El universo pone este número frente a ti. Para alinear tu '}
                  <GlossaryTerm term="SARA" definition={lang.startsWith('en') ? 'Reticular Activating System. A neural filter that directs your focus toward what you program as relevant.' : 'Sistema de Activación Reticular Ascendente. Filtro neurológico que dirige tu atención hacia lo que programas como relevante.'}>SARA</GlossaryTerm>
                  {lang.startsWith('en')
                    ? ', first recognize what low emotion, distraction, or fear is accompanying you right now.'
                    : ', primero reconoce qué emoción baja, distracción o temor te acompaña ahora mismo.'}
                </p>

                <div style={{ marginBottom: '18px' }}>
                  <textarea
                    value={transmuteEmotion}
                    onChange={e => setTransmuteEmotion(e.target.value)}
                    className="input-luxury"
                    rows={3}
                    placeholder={lang.startsWith('en') ? "e.g. I feel scattered and afraid of not finishing my financial tasks today..." : "Ej: Siento dispersión y miedo a no terminar mis tareas financieras hoy..."}
                    style={{ padding: '10px', resize: 'none', fontSize: '0.78rem' }}
                    required
                  />
                </div>

                <button 
                  onClick={handleNextToBreath}
                  className="btn-gold" 
                  style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900 }}
                >
                  {lang.startsWith('en') ? 'ALIGN FREQUENCY ➜' : 'ALINEAR FRECUENCIA ➜'}
                </button>
              </div>
            )}

            {/* PASO 2: SOMATIC ALIGNMENT (BREATHING) */}
            {transmuteStep === 2 && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '1.5rem' }}>🌀</span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--white-soft)', margin: '4px 0 2px' }}>
                  {lang.startsWith('en') ? 'SOMATIC CALIBRATION' : 'CALIBRACIÓN SOMÁTICA'}
                </h3>
                <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '16px' }}>
                  {lang.startsWith('en') ? 'DISSOLVE TENSION AT VAGAL LEVEL' : 'DISUELVE LA TENSIÓN A NIVEL VAGAL'}
                </p>

                <div style={{ 
                  width: '110px', 
                  height: '110px', 
                  borderRadius: '50%', 
                  background: tBreathPhase === 'inhale' ? 'rgba(56,189,248,0.1)' : tBreathPhase === 'hold' ? 'rgba(212,168,83,0.15)' : 'rgba(56,189,248,0.03)',
                  border: `3px solid ${tBreathPhase === 'inhale' ? '#38BDF8' : tBreathPhase === 'hold' ? 'var(--gold-mid)' : 'rgba(255,255,255,0.06)'}`,
                  margin: '0 auto 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: tBreathPhase === 'hold' ? '0 0 25px rgba(212,168,83,0.25)' : 'none',
                  transform: `scale(${tBreathPhase === 'inhale' ? 1.25 : tBreathPhase === 'hold' ? 1.25 : 0.95})`,
                  transition: 'all 1s ease'
                }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-mono)' }}>{tBreathSecs}s</span>
                  <span style={{ fontSize: '0.45rem', color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {tBreathPhase === 'inhale' ? (lang.startsWith('en') ? 'INHALE' : 'INHALA') : tBreathPhase === 'hold' ? (lang.startsWith('en') ? 'HOLD' : 'RETÉN') : (lang.startsWith('en') ? 'EXHALE' : 'EXHALA')}
                  </span>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', minHeight: '36px', lineHeight: 1.4, padding: '0 10px' }}>
                  {tBreathPhase === 'inhale' && (lang.startsWith('en') ? "Inhale deeply the numerical order..." : "Inhala profundamente el orden numérico...")}
                  {tBreathPhase === 'hold' && (lang.startsWith('en') ? "Hold and transmute the emotional blockage..." : "Sostén y transmuta el bloqueo emocional...")}
                  {tBreathPhase === 'exhale' && (lang.startsWith('en') ? "Exhale and release all friction in this center..." : "Exhala y libera toda fricción en este centro...")}
                </p>

                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  {[1, 2, 3].map(c => (
                    <div 
                      key={c} 
                      style={{ 
                        width: '24px', 
                        height: '6px', 
                        borderRadius: '3px',
                        background: c <= tBreathCycles ? 'var(--gold-mid)' : 'rgba(255,255,255,0.06)',
                        transition: 'background 0.3s'
                      }} 
                    />
                  ))}
                </div>
                <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', marginTop: '6px' }}>
                  {lang.startsWith('en') ? `ALIGNMENTS COMPLETED: ${tBreathCycles} OF 3` : `ALINEACIONES COMPLETADAS: ${tBreathCycles} DE 3`}
                </p>
              </div>
            )}

            {/* PASO 3: DECRETO Y MICROACCIÓN */}
            {transmuteStep === 3 && (
              <form onSubmit={handleFinishTransmutation}>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <span style={{ fontSize: '1.5rem' }}>✍🏼</span>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--white-soft)', margin: '4px 0 2px' }}>
                    {lang.startsWith('en') ? 'TRANSMUTATION DECREE' : 'DECRETO DE TRANSMUTACIÓN'}
                  </h3>
                  <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', letterSpacing: '0.05em' }}>
                    {lang.startsWith('en') ? 'SEAL YOUR POWER AND COMMITMENT TO ACTION' : 'SELLA TU PODER Y TU COMPROMISO DE ACCIÓN'}
                  </p>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ fontSize: '0.65rem', color: 'var(--gold-mid)', display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>
                    {lang.startsWith('en') ? 'SOVEREIGN TRANSMUTATION DECREE' : 'DECRETO DE TRANSMUTACIÓN SOBERANA'}
                  </label>
                  <textarea
                    value={transmuteDecree}
                    onChange={e => setTransmuteDecree(e.target.value)}
                    className="input-luxury"
                    rows={2}
                    style={{ padding: '8px', resize: 'none', fontSize: '0.78rem' }}
                    required
                  />
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ fontSize: '0.65rem', color: 'var(--gold-mid)', display: 'block', marginBottom: '6px', textAlign: 'left', fontWeight: 'bold' }}>
                    {lang.startsWith('en') ? 'IMMEDIATE MICRO-ACTION (15 MINUTES)' : 'MICRO-ACCIÓN INMEDIATA (15 MINUTOS)'}
                  </label>
                  <input
                    type="text"
                    value={transmuteAction}
                    onChange={e => setTransmuteAction(e.target.value)}
                    className="input-luxury"
                    style={{ padding: '8px', fontSize: '0.78rem' }}
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="btn-gold animate-glowPulse" 
                  style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900 }}
                >
                  {lang.startsWith('en') ? 'SEAL TRANSMUTATION RITUAL ➜' : 'SELLA RITUAL DE TRANSMUTACIÓN ➜'}
                </button>
              </form>
            )}

            {/* PASO 4: ÉXITO */}
            {transmuteStep === 4 && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '2.5rem' }}>⚜️</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--white-soft)', margin: '6px 0 2px' }}>
                  {lang.startsWith('en') ? 'TRANSMUTED SYNCHRONICITY' : 'SINCRONICIDAD TRANSMUTADA'}
                </h3>
                <p style={{ fontSize: '0.6rem', color: '#10B981', background: 'rgba(16,185,129,0.1)', padding: '2px 10px', borderRadius: '99px', display: 'inline-block', marginBottom: '16px', fontWeight: 900 }}>
                  {lang.startsWith('en') ? 'PORTAL INTEGRATED INTO THE LEGACY' : 'PORTAL INTEGRADO EN EL LEGADO'}
                </p>
                
                <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '18px' }}>
                  {lang.startsWith('en')
                    ? 'Your electromagnetic channel has been aligned. Your mental resistance has been transformed into empire direction. Go and execute your micro-action right now:'
                    : 'Tu canal electromagnético ha sido alíneado. Tu resistencia mental se ha transformado en dirección de imperio. Ve y ejecuta tu micro-acción ahora mismo:'}
                </p>

                <div style={{ 
                  background: 'rgba(56,189,248,0.05)', 
                  borderLeft: '4px solid #38BDF8', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  textAlign: 'left', 
                  fontSize: '0.78rem', 
                  color: '#38BDF8',
                  fontWeight: 700,
                  lineHeight: 1.4,
                  marginBottom: '20px'
                }}>
                  ⚡ "{transmuteAction}"
                </div>

                <button 
                  type="button"
                  onClick={() => setShowTransmuteModal(false)}
                  className="btn-gold" 
                  style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900 }}
                >
                  {lang.startsWith('en') ? 'UNDERSTOOD & ACT 🏼' : 'ENTENDIDO & ACTUAR 🏼'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE: TRANSMUTADOR DE DESEO ARDIENTE (NAPOLEÓN HILL FOCUS CHAMBER)
// ─────────────────────────────────────────────────────────────────────────────
function TransmutadorDeseoView() {
  const theme = useRTGStore(state => state.theme);
  const isLight = theme === 'light';
  const [deseos, setDeseos] = useLocalStorage('rtg_burning_desires', []);
  const [newDesire, setNewDesire] = useState('');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [activeDesire, setActiveDesire] = useState(null);
  const [step, setStep] = useState(1); // 1: Resistance, 2: Somatic Breath, 3: Action, 4: Success
  const [distraction, setDistraction] = useState('');
  const [microAction, setMicroAction] = useState('');
  
  // Breathing animation states
  const [breathPhase, setBreathPhase] = useState('idle'); // 'idle', 'inhale', 'hold', 'exhale'
  const [breathSecs, setBreathSecs] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);
  
  // Audio Refs
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const breathTimerRef = useRef(null);

  const startTone = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      stopTone();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, ctx.currentTime); // Somatic resonance frequency
      gain.gain.setValueAtTime(0.06, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
    } catch(e) {
      console.error(e);
    }
  };

  const stopTone = () => {
    if (oscRef.current) {
      try { oscRef.current.stop(); } catch(e){}
      oscRef.current = null;
    }
  };

  const handleAddDesire = (e) => {
    e.preventDefault();
    if (!newDesire.trim()) return;
    
    const item = {
      id: Date.now(),
      text: newDesire.trim(),
      created: new Date().toLocaleDateString('es-CO')
    };
    
    setDeseos(prev => [...(prev || []), item]);
    setNewDesire('');
    alert(VOICE.success_desire_saved);
  };

  const handleDeleteDesire = (id) => {
    if (!window.confirm(VOICE.confirm_delete_desire)) return;
    setDeseos(prev => (prev || []).filter(d => d.id !== id));
  };

  const handleStartTransmuter = (desire) => {
    setActiveDesire(desire);
    setDistraction('');
    setMicroAction('');
    setStep(1);
    setBreathPhase('idle');
    setBreathCycles(0);
    setShowModal(true);
  };

  const handleNextToBreath = () => {
    if (!distraction.trim()) {
      alert(VOICE.validate_desire_empty);
      return;
    }
    setStep(2);
    startBreathCycle();
  };

  const startBreathCycle = () => {
    setBreathPhase('inhale');
    setBreathSecs(4);
    setBreathCycles(0);
    startTone();
    
    let count = 4;
    let cycles = 0;
    let phase = 'inhale';

    if (breathTimerRef.current) clearInterval(breathTimerRef.current);

    breathTimerRef.current = setInterval(() => {
      count--;
      if (count <= 0) {
        if (phase === 'inhale') {
          phase = 'hold';
          count = 4;
        } else if (phase === 'hold') {
          phase = 'exhale';
          count = 4;
        } else if (phase === 'exhale') {
          cycles++;
          setBreathCycles(cycles);
          if (cycles >= 3) {
            clearInterval(breathTimerRef.current);
            stopTone();
            setStep(3);
            return;
          }
          phase = 'inhale';
          count = 4;
        }
      }
      setBreathPhase(phase);
      setBreathSecs(count);
    }, 1000);
  };

  const handleFinishTransmuter = (e) => {
    e.preventDefault();
    if (!microAction.trim()) return;

    // Guardar en el historial de transmutaciones
    const historyEntry = {
      id: Date.now(),
      desireText: activeDesire.text,
      distractionText: distraction.trim(),
      actionText: microAction.trim(),
      date: new Date().toLocaleString('es-CO')
    };

    const history = JSON.parse(localStorage.getItem('rtg_transmutation_history') || '[]');
    localStorage.setItem('rtg_transmutation_history', JSON.stringify([historyEntry, ...history]));

    setStep(4);
  };

  useEffect(() => {
    return () => {
      clearInterval(breathTimerRef.current);
      stopTone();
    };
  }, []);

  return (
    <div style={{ width: '100%' }}>
      {/* Cita de Napoleon Hill */}
      <div className="card-gold" style={{ padding: '14px', marginBottom: '16px', borderLeft: '3px solid var(--gold-mid)' }}>
        <p style={{ fontSize: '0.68rem', fontStyle: 'italic', color: 'var(--white-soft)', margin: 0, lineHeight: 1.5 }}>
          "El punto de partida de todo logro es el DESEO ARDIENTE. El deseo no es un simple anhelo, es una obsesión pulsante que transmuta toda resistencia en poder." — Napoleón Hill
        </p>
      </div>

      {/* Listado de Deseos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
        {deseos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '16px', background: 'var(--black-void)', border: '1px solid var(--black-border)', borderRadius: '12px', color: 'var(--white-dim)' }}>
            <p style={{ fontSize: '0.72rem', margin: 0 }}>{VOICE.empty_desires}</p>
          </div>
        ) : (
          deseos.map(d => (
            <div key={d.id} className="card-glow" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              padding: '12px 14px', 
              background: 'rgba(212,168,83,0.02)', 
              border: '1px solid rgba(212,168,83,0.15)', 
              borderRadius: '12px' 
            }}>
              <div style={{ flex: 1, minWidth: 0, paddingRight: '12px' }}>
                <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', fontWeight: 700, margin: '0 0 2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>🔥</span> <span style={{ color: 'var(--gold-light)' }}>{d.text}</span>
                </p>
                <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', margin: 0 }}>FORJADO EL {d.created}</p>
              </div>
              
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  onClick={() => handleStartTransmuter(d)}
                  className="btn-gold animate-glowPulse"
                  style={{ padding: '6px 10px', fontSize: '0.58rem', fontWeight: 900, whiteSpace: 'nowrap' }}
                >
                  🌀 TRANSMUTAR
                </button>
                <button 
                  onClick={() => handleDeleteDesire(d.id)}
                  style={{ background: 'none', border: '1px solid rgba(251,113,133,0.2)', color: '#FB7185', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Formulario para agregar Deseo */}
      <form onSubmit={handleAddDesire} style={{ background: 'var(--black-void)', border: '1px solid var(--black-border)', padding: '14px', borderRadius: '12px' }}>
        <p style={{ fontSize: '0.55rem', fontWeight: 900, color: 'var(--gold-mid)', letterSpacing: '0.05em', marginBottom: '8px' }}>📝 ESTABLECER NUEVO DESEO ARDIENTE MENTAL</p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input 
            type="text" 
            value={newDesire} 
            onChange={e => setNewDesire(e.target.value)}
            placeholder={VOICE.ph_desire}
            className="input-luxury"
            style={{ flex: 1, padding: '8px', fontSize: '0.72rem', height: '34px', background: 'var(--black-card)' }}
            required
          />
          <button type="submit" className="btn-gold" style={{ padding: '0 12px', fontSize: '0.62rem', fontWeight: 900, height: '34px' }}>
            FIJAR DESEO
          </button>
        </div>
      </form>

      {/* ── MODAL DEL PROCESO DE TRANSMUTACIÓN ELECTROMAGNÉTICA (FULLSCREEN-ISH OVERLAY) ── */}
      {showModal && (
        <div className="animate-fadeIn" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: theme === 'light' ? 'rgba(245, 239, 235, 0.96)' : 'rgba(5, 5, 7, 0.96)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--black-card)',
            border: '2px solid var(--gold-mid)',
            borderRadius: '20px',
            padding: '24px',
            maxWidth: '440px',
            width: '100%',
            boxShadow: '0 10px 40px rgba(212,168,83,0.15)',
            position: 'relative'
          }}>
            {/* Cerrar modal */}
            <button 
              onClick={() => { setShowModal(false); stopTone(); clearInterval(breathTimerRef.current); }}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--white-dim)', fontSize: '0.75rem', cursor: 'pointer' }}
            >
              CERRAR X
            </button>

            {/* PASO 1: CAPTURA DE RESISTENCIA */}
            {step === 1 && (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <span style={{ fontSize: '1.5rem' }}>🌀</span>
                  <h3 style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--gold-light)', margin: '4px 0 2px' }}>PASO 1: CAPTURA DE RESISTENCIA</h3>
                  <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', letterSpacing: '0.05em' }}>RECONOCE LO QUE TE DETIENE EN ESTE INSTANTE</p>
                </div>
                
                <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '12px' }}>
                  Para transmutar una energía baja (pereza, distracción, miedo, duda), primero debemos reconocerla sin juzgarnos. ¿Qué distractor mental o cansancio estás experimentando en este preciso momento?
                </p>

                <div style={{ marginBottom: '16px' }}>
                  <textarea
                    value={distraction}
                    onChange={e => setDistraction(e.target.value)}
                    className="input-luxury"
                    rows={3}
                    placeholder={VOICE.ph_transmute_confession}
                    style={{ padding: '10px', resize: 'none', fontSize: '0.72rem' }}
                    required
                  />
                </div>

                <button 
                  onClick={handleNextToBreath}
                  className="btn-gold" 
                  style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900 }}
                >
                  SIGUIENTE: TRANSMUTAR ENERGÍA ➜
                </button>
              </div>
            )}

            {/* PASO 2: SOMATIC BREATH SYNC */}
            {step === 2 && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '1.5rem' }}>🔥</span>
                <h3 style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--gold-light)', margin: '4px 0 2px' }}>PASO 2: RESPIRACIÓN SOBERANA</h3>
                <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', letterSpacing: '0.05em', marginBottom: '16px' }}>COMPRIME LA RESISTENCIA Y LIBERA PODER</p>

                {/* Glowing desire */}
                <div style={{ background: 'rgba(212,168,83,0.04)', border: '1px solid rgba(212,168,83,0.2)', padding: '12px', borderRadius: '10px', marginBottom: '20px' }}>
                  <p style={{ fontSize: '0.52rem', color: 'var(--gold-mid)', fontWeight: 800, margin: '0 0 4px' }}>MEDITANDO EN TU DESEO ARDIENTE</p>
                  <p style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff', margin: 0 }}>"{activeDesire.text}"</p>
                </div>

                {/* Somatic Breathing Orb */}
                <div style={{ 
                  width: '120px', 
                  height: '120px', 
                  borderRadius: '50%', 
                  background: breathPhase === 'inhale' ? 'rgba(56,189,248,0.1)' : breathPhase === 'hold' ? 'rgba(212,168,83,0.15)' : 'rgba(56,189,248,0.03)',
                  border: `3px solid ${breathPhase === 'inhale' ? '#38BDF8' : breathPhase === 'hold' ? 'var(--gold-mid)' : 'rgba(255,255,255,0.06)'}`,
                  margin: '0 auto 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: breathPhase === 'hold' ? '0 0 30px rgba(212,168,83,0.25)' : 'none',
                  transform: `scale(${breathPhase === 'inhale' ? 1.25 : breathPhase === 'hold' ? 1.25 : 0.95})`,
                  transition: 'all 1s ease'
                }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-mono)' }}>{breathSecs}s</span>
                  <span style={{ fontSize: '0.45rem', color: 'var(--white-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{breathPhase}</span>
                </div>

                {/* Subtext info */}
                <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', minHeight: '36px', lineHeight: 1.4, padding: '0 10px' }}>
                  {breathPhase === 'inhale' && "🌬️ Inhala profundo... absorbe tu cansancio y llévalo a tu centro."}
                  {breathPhase === 'hold' && "⚡ ¡RETÉN Y COMPRIME! Siente el calor de transmutación arder en tu núcleo."}
                  {breathPhase === 'exhale' && "🔥 EXHALA CON PODER. Libera el fuego de acción electromagnética."}
                </p>

                {/* Progress bar cycles */}
                <div style={{ marginTop: '16px', display: 'flex', justifySelf: 'center', justifyContent: 'center', gap: '8px' }}>
                  {[1, 2, 3].map(c => (
                    <div 
                      key={c} 
                      style={{ 
                        width: '24px', 
                        height: '6px', 
                        borderRadius: '3px',
                        background: c <= breathCycles ? 'var(--gold-mid)' : 'rgba(255,255,255,0.06)',
                        transition: 'background 0.3s'
                      }} 
                    />
                  ))}
                </div>
                <p style={{ fontSize: '0.52rem', color: 'var(--white-dim)', marginTop: '6px' }}>CICLOS ENERGÉTICOS COMPLETADOS: {breathCycles} DE 3</p>
              </div>
            )}

            {/* PASO 3: COMPROMISO DE ACCIÓN NO-NEGOCIABLE */}
            {step === 3 && (
              <form onSubmit={handleFinishTransmuter}>
                <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                  <span style={{ fontSize: '1.5rem' }}>🎯</span>
                  <h3 style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--gold-light)', margin: '4px 0 2px' }}>PASO 3: ACCIÓN INMEDIATA</h3>
                  <p style={{ fontSize: '0.6rem', color: 'var(--white-dim)', letterSpacing: '0.05em' }}>SELLAR EL CAMBIO CON MOVIMIENTO FÍSICO</p>
                </div>
                
                <p style={{ fontSize: '0.72rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '12px' }}>
                  La energía transmutada debe dirigirse de inmediato a una acción. ¿Cuál es la **micro-acción específica e innegociable de 15 minutos** que vas a realizar *ahora mismo* para avanzar en tu deseo?
                </p>

                <div style={{ marginBottom: '16px' }}>
                  <input
                    type="text"
                    value={microAction}
                    onChange={e => setMicroAction(e.target.value)}
                    className="input-luxury"
                    placeholder={VOICE.ph_transmute_action}
                    style={{ padding: '10px', fontSize: '0.72rem' }}
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="btn-gold animate-glowPulse" 
                  style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900 }}
                >
                  🛡️ SELLAR TRANSMUTACIÓN DE FUEGO
                </button>
              </form>
            )}

            {/* PASO 4: SUCCESS */}
            {step === 4 && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '2.5rem' }}>🔥</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 900, color: 'var(--gold-light)', margin: '6px 0 2px' }}>ENERGÍA SOBERANA ALINEADA</h3>
                <p style={{ fontSize: '0.6rem', color: '#10B981', background: 'rgba(16,185,129,0.1)', padding: '2px 10px', borderRadius: '99px', display: 'inline-block', marginBottom: '16px', fontWeight: 900 }}>TRANSMUTACIÓN EXITOSA</p>
                
                <p style={{ fontSize: '0.78rem', color: 'var(--white-soft)', lineHeight: 1.5, marginBottom: '18px' }}>
                  El cansancio o distractor ha sido transmutado en drive electromagnético. La complacencia no tiene lugar en tu Imperio. Ve y ejecuta tu micro-acción no-negociable de inmediato:
                </p>

                <div style={{ 
                  background: 'rgba(56,189,248,0.05)', 
                  borderLeft: '4px solid #38BDF8', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  textAlign: 'left', 
                  fontSize: '0.78rem', 
                  color: '#38BDF8',
                  fontWeight: 700,
                  lineHeight: 1.4,
                  marginBottom: '20px'
                }}>
                  ⚡ "{microAction}"
                </div>

                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-gold" 
                  style={{ width: '100%', padding: '12px', fontSize: '0.78rem', fontWeight: 900 }}
                >
                  VAMOS CON TODA 🏼🔥
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
