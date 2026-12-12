/**
 * Road to GOAT — Ingeniería del Estado Interno (Módulo Alquimia)
 * Regulación del sistema nervioso, cultivo de vitalidad (Neidan Qi -> Shen)
 * y anclaje somático-cognitivo (Kuji-in 9 Sellos).
 */

export interface PostureCue {
  id: string;
  label: string;
  cue: string;
  zone: 'cervical' | 'tongue' | 'gaze' | 'crown';
}

export interface SessionPhase {
  id: string;
  title: string;
  durationSec: number;
  instruction: string;
  mandatoryClose?: boolean;
}

export interface KujiInSeal {
  order: number;
  name: string;
  kanji: string;
  archetype: string;
  mudraSummary: string;
  breathCue: string;
  anchorPhrase: string;
  bestUseCase: string;
  quickPreset?: boolean;
}

export const NEIDAN_QI_SHEN_PROTOCOL = {
  id: 'neidan-qi-shen',
  title: 'Refinamiento Qi → Shen',
  subtitle: 'De vitalidad dispersa a claridad mental estable',
  totalDurationLabel: '8–12 min',
  candleAnalogy: {
    jing: 'La cera (Jing): reserva biológica, sueño y recuperación.',
    qi: 'La llama (Qi): calor, respiración y energía circulante en el abdomen.',
    shen: 'La luz (Shen): atención nítida, calma y lucidez. Sin una llama estable no hay luz clara.'
  },
  pillars: [
    {
      title: '1. Base abdominal',
      summary: 'Acumula calma y respiración en el bajo abdomen (Dan Tian Inferior) antes de dirigir atención hacia arriba.'
    },
    {
      title: '2. Calma emocional',
      summary: 'La agitación dispersa la atención. Estabiliza el ritmo respiratorio antes de iniciar el ascenso.'
    },
    {
      title: '3. Ascenso suave',
      summary: 'Deja que la sensación de claridad suba de forma natural por la columna sin apretar mandíbula ni frente.'
    },
    {
      title: '4. Intención sin tensión (Yi)',
      summary: 'Atención presente pero relajada: observar sin forzar evita presión en la cabeza.'
    }
  ],
  postureChecklist: [
    {
      id: 'cervical',
      label: 'Alineación cervical',
      cue: 'Alarga suavemente la nuca hacia arriba, mentón levemente recogido y hombros sueltos.',
      zone: 'cervical'
    },
    {
      id: 'tongue',
      label: 'Puente lingual (Ren–Du)',
      cue: 'Apoya la punta de la lengua suavemente en el paladar superior, detrás de los dientes.',
      zone: 'tongue'
    },
    {
      id: 'gaze',
      label: 'Mirada elevada sin tensión',
      cue: 'Con ojos cerrados o semicerrados, orienta suavemente la atención hacia arriba sin forzar los músculos oculares.',
      zone: 'gaze'
    },
    {
      id: 'crown',
      label: 'Eje en coronilla (Baihui)',
      cue: 'Siente una apertura ligera en la parte superior de la cabeza manteniendo el abdomen relajado.',
      zone: 'crown'
    }
  ] as PostureCue[],
  phases: [
    {
      id: 'tierra-limpia',
      title: 'Fase 1 · Tierra Limpia',
      durationSec: 180,
      instruction: 'Ojos cerrados, respiración abdominal lenta (4 s inhalar / 6 s exhalar). Suelta el ruido mental y asienta el peso en el abdomen.'
    },
    {
      id: 'ascenso-baihui',
      title: 'Fase 2 · Ascenso hacia Baihui',
      durationSec: 240,
      instruction: 'Al inhalar, acompaña una sensación ligera de ascenso por la columna hasta la coronilla. Sin forzar presión ni contener el aire.'
    },
    {
      id: 'cierre-dantian',
      title: 'Fase 3 · Anclaje en Dan Tian (Obligatorio)',
      durationSec: 90,
      instruction: 'Baja toda la atención y el calor al bajo abdomen (tres dedos debajo del ombligo). Respira profundo 5 veces antes de abrir los ojos.',
      mandatoryClose: true
    }
  ] as SessionPhase[],
  nutritionSupport: {
    note: 'Guía tradicional orientada a ligereza digestiva 2–3 horas antes de practicar (sin restringir tu plan proteico diario).',
    favor: [
      'Cereales suaves (avena cocida, arroz, mijo) y vegetales verdes o de raíz.',
      'Frutos secos y semillas en porciones moderadas (nueces, almendras, sésamo negro, chía).',
      'Grasas limpias (aguacate, aceite de oliva extra virgen) y frutas suaves.',
      'Infusiones calmantes: manzanilla, crisantemo o té blanco suave solo por la mañana.'
    ],
    avoidBeforePractice: [
      'Comidas copiosas, fritas o ultraprocesadas en las 2–3 h previas.',
      'Exceso de azúcares refinados o bebidas heladas justo antes de sentarte.',
      'Estimulantes altos (bebidas energéticas, exceso de cafeína), alcohol o nicotina antes de la sesión.'
    ]
  },
  safetyNotice: 'No fuerces la mirada ni la atención hacia la cabeza si tienes hipertensión no controlada, migraña activa, fatiga extrema o mareo. Cierra siempre la práctica descendiendo la atención al abdomen.',
  reference: 'Inspirado en principios clásicos del Neidan (Tres Tesoros / San Bao) y literatura moderna de Qigong (Dr. Yang, Jwing-Ming).'
};

export const KUJI_IN_PROTOCOL = {
  id: 'kuji-in-seals',
  title: 'Kuji-in · Los 9 Sellos de Enfoque',
  subtitle: 'Anclaje somático-cognitivo de 60–90 s antes de ejecutar',
  originNote: 'Originado en el taoísmo clásico chino y refinado en tradiciones contemplativas japonesas. En Road to GOAT se aplica como rutina motora-respiratoria para inducir foco bajo presión.',
  seals: [
    {
      order: 1,
      name: 'Rin',
      kanji: '臨',
      archetype: 'Fuerza y Base',
      mudraSummary: 'Manos entrelazadas con dedos medios extendidos y unidos apuntando al frente.',
      breathCue: 'Inhala profundo al abdomen; exhala firme anclando hombros.',
      anchorPhrase: 'Mi cuerpo y mi mente están firmes en el presente.',
      bestUseCase: 'Al iniciar la jornada o vencer la inercia.',
      quickPreset: true
    },
    {
      order: 2,
      name: 'Pyō',
      kanji: '兵',
      archetype: 'Dirección de Energía',
      mudraSummary: 'Anulares y meñiques entrelazados hacia adentro; índices unidos y pulgares paralelos.',
      breathCue: 'Exhalación dirigida y controlada por la nariz.',
      anchorPhrase: 'Canalizo mi energía en una sola prioridad.',
      bestUseCase: 'Justo antes de un bloque de Deep Work.',
      quickPreset: true
    },
    {
      order: 3,
      name: 'Tō',
      kanji: '闘',
      archetype: 'Armonía y Ritmo',
      mudraSummary: 'Índices y medios plegados; anulares y meñiques extendidos y unidos.',
      breathCue: 'Respiración simétrica 4–4 para estabilizar pulsaciones.',
      anchorPhrase: 'Opero con calma incluso bajo fricción.',
      bestUseCase: 'Antes de una conversación o negociación tensa.'
    },
    {
      order: 4,
      name: 'Sha',
      kanji: '者',
      archetype: 'Regulación y Recuperación',
      mudraSummary: 'Índices unidos en punta; resto de dedos entrelazados suavemente hacia el interior.',
      breathCue: 'Exhalación más larga que la inhalación (4–6).',
      anchorPhrase: 'Libero tensión innecesaria y recupero control.',
      bestUseCase: 'En pausas entre bloques intensos o tras un error.'
    },
    {
      order: 5,
      name: 'Kai',
      kanji: '皆',
      archetype: 'Anticipación y Criterio',
      mudraSummary: 'Todos los dedos entrelazados hacia afuera formando un escudo compacto.',
      breathCue: 'Inhalación silenciosa con postura erguida.',
      anchorPhrase: 'Veo con claridad las consecuencias antes de actuar.',
      bestUseCase: 'Antes de tomar decisiones en Bóveda EV o Capital.'
    },
    {
      order: 6,
      name: 'Jin',
      kanji: '陣',
      archetype: 'Lectura y Presencia',
      mudraSummary: 'Todos los dedos entrelazados hacia adentro cerrando las palmas.',
      breathCue: 'Respiración serena con mandíbula relajada.',
      anchorPhrase: 'Escucho y observo sin reaccionar por impulso.',
      bestUseCase: 'Antes de reuniones con clientes o liderazgo.'
    },
    {
      order: 7,
      name: 'Retsu',
      kanji: '列',
      archetype: 'Enfoque Absoluto',
      mudraSummary: 'Puño derecho rodea el índice izquierdo extendido verticalmente.',
      breathCue: 'Una inhalación nítida seguida de silencio mental de 3 s.',
      anchorPhrase: 'Corto la distracción; solo existe esta tarea.',
      bestUseCase: 'Para cortar procrastinación o revisar el teléfono.',
      quickPreset: true
    },
    {
      order: 8,
      name: 'Zai',
      kanji: '在',
      archetype: 'Dominio del Entorno',
      mudraSummary: 'Palmas abiertas hacia afuera formando un triángulo con pulgares e índices.',
      breathCue: 'Inhalación amplia expandiendo costillas.',
      anchorPhrase: 'No controlo todo afuera, pero gobierno mi respuesta.',
      bestUseCase: 'En días caóticos o cambios de planes.'
    },
    {
      order: 9,
      name: 'Zen',
      kanji: '前',
      archetype: 'Claridad Total',
      mudraSummary: 'Mano izquierda reposa abierta sobre la derecha (pulgares tocándose o palmas serenas).',
      breathCue: 'Exhalación larga soltando el esfuerzo.',
      anchorPhrase: 'Mente limpia, acción precisa, cierre en calma.',
      bestUseCase: 'Cierre de sesión o transición nocturna.'
    }
  ] as KujiInSeal[]
};

export const KUJI_IN_QUICK_PRESET_SEALS = KUJI_IN_PROTOCOL.seals.filter(s => s.quickPreset);
