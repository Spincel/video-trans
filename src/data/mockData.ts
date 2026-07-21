import { Deputy, VideoEvent } from '../types';

export const INITIAL_DEPUTIES: Deputy[] = [
  {
    id: 'dep-1',
    name: 'Dip. Alba Cristal Espinoza Peña',
    title: 'Presidenta de la Comisión de Gobierno',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    district: 'Distrito 15 - Compostela',
    party: 'Morena',
    partyColor: '#991B1B', // Dark red
    commissions: [
      { name: 'Gobernación y Puntos Constitucionales', role: 'Presidente' },
      { name: 'Hacienda, Cuenta Pública y Presupuesto', role: 'Vocal' }
    ],
    officialUrl: 'https://congresonayarit.gob.mx/diputados/alba-cristal-espinoza-pena/',
    biography: 'Diputada Local de la XXXIV Legislatura. Presidenta del Congreso del Estado de Nayarit, impulsora de la transparencia presupuestal y desarrollo sustentable.',
    email: 'alba.espinoza@congresonayarit.gob.mx',
    phone: '311 215 2000 ext. 101'
  },
  {
    id: 'dep-2',
    name: 'Dip. Luis Fernando Pardo González',
    title: 'Presidente de la Mesa Directiva',
    photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400',
    district: 'Distrito 4 - Tepic',
    party: 'Morena',
    partyColor: '#991B1B',
    commissions: [
      { name: 'Justicia y Derechos Humanos', role: 'Presidente' },
      { name: 'Gobernación y Puntos Constitucionales', role: 'Secretario' }
    ],
    officialUrl: 'https://congresonayarit.gob.mx/diputados/luis-fernando-pardo/',
    biography: 'Licenciado en Derecho, promotor de reformas judiciales, acceso a la justicia y derechos humanos en las comunidades originarias de Nayarit.',
    email: 'luis.pardo@congresonayarit.gob.mx',
    phone: '311 215 2000 ext. 104'
  },
  {
    id: 'dep-3',
    name: 'Dip. Selene Lorena Cárdenas Pedraza',
    title: 'Vocal de la Mesa Directiva',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400',
    district: 'Distrito 12 - Xalisco',
    party: 'MC',
    partyColor: '#EA580C', // Orange
    commissions: [
      { name: 'Igualdad de Género y Familia', role: 'Presidente' },
      { name: 'Educación y Cultura', role: 'Vicepresidente' }
    ],
    officialUrl: 'https://congresonayarit.gob.mx/diputados/selene-cardenas-pedraza/',
    biography: 'Defensora de la equidad de género, erradicación de la violencia de género y fortalecimiento de la infraestructura educativa en la zona rural.',
    email: 'selene.cardenas@congresonayarit.gob.mx',
    phone: '311 215 2000 ext. 112'
  },
  {
    id: 'dep-4',
    name: 'Dip. Francisco Piña Herrera',
    title: 'Presidente de Comisión de Educación',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    district: 'Distrito 8 - Santiago Ixcuintla',
    party: 'PVEM',
    partyColor: '#15803D', // Green
    commissions: [
      { name: 'Educación y Cultura', role: 'Presidente' },
      { name: 'Turismo y Medio Ambiente', role: 'Secretario' }
    ],
    officialUrl: 'https://congresonayarit.gob.mx/diputados/francisco-pina-herrera/',
    biography: 'Profesor y legislador comprometido con los derechos de las y los docentes, becas universitarias y preservación del medio ambienteCostero.',
    email: 'francisco.pina@congresonayarit.gob.mx'
  },
  {
    id: 'dep-5',
    name: 'Dip. Laura Inés Rangel Huerta',
    title: 'Coordinadora de Grupo Parlamentario',
    photoUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=400',
    district: 'Representación Proporcional',
    party: 'PAN',
    partyColor: '#1D4ED8', // Blue
    commissions: [
      { name: 'Hacienda, Cuenta Pública y Presupuesto', role: 'Vicepresidente' },
      { name: 'Seguridad Pública', role: 'Vocal' }
    ],
    officialUrl: 'https://congresonayarit.gob.mx/diputados/laura-rangel-huerta/',
    biography: 'Economista y fiscalista. Enfocada en la rendición de cuentas del gasto público del Estado y financiamiento para municipios.',
    email: 'laura.rangel@congresonayarit.gob.mx'
  },
  {
    id: 'dep-6',
    name: 'Dip. Rodrigo Polanco Sojo',
    title: 'Presidente de Comisión de Salud',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    district: 'Distrito 2 - Tepic Norte',
    party: 'PRI',
    partyColor: '#B91C1C', // Red/Green
    commissions: [
      { name: 'Salud y Seguridad Social', role: 'Presidente' },
      { name: 'Infraestructura y Obras', role: 'Vocal' }
    ],
    officialUrl: 'https://congresonayarit.gob.mx/diputados/rodrigo-polanco-sojo/',
    biography: 'Médico especialista y representante popular. Promotor del abastecimiento garantizado de medicamentos y modernización de hospitales en Nayarit.',
    email: 'rodrigo.polanco@congresonayarit.gob.mx'
  }
];

export const INITIAL_VIDEOS: VideoEvent[] = [
  {
    id: 'vid-101',
    title: 'Sesión Ordinaria de la XXXIV Legislatura - Dictamen de Ley de Ingresos y Egresos',
    eventType: 'sesion',
    sessionType: 'ordinaria',
    date: '2026-05-18',
    time: '11:00 AM',
    duration: '1h 45m',
    durationSeconds: 6300,
    location: 'Recinto Oficial del Poder Legislativo (Sede Central, Tepic)',
    description: 'Sesión Ordinaria referente al análisis del paquete presupuestal, reformas a la Ley de Agua Potable y Alcantarillado y pronunciamientos en materia de transparencia.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    nextcloudPath: '/respaldo-mp4/2026/05/Sesion_Ordinaria_18052026.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=600',
    summary: 'Durante la Sesión Ordinaria, las y los legisladores aprobaron con 28 votos a favor la reforma a la Ley de Agua Potable para garantizar tarifas sociales a grupos vulnerables. Asimismo, la Dip. Alba Cristal Espinoza hizo uso de la voz para presentar el informe de fiscalización de recursos públicos del primer trimestre.',
    keyTopics: ['Presupuesto', 'Agua Potable', 'Transparencia', 'Hacienda Local', 'Fiscalización'],
    featuredDeputies: ['dep-1', 'dep-2', 'dep-5'],
    transcript: [
      {
        id: 't1',
        startTime: 12,
        endTime: 45,
        speakerId: 'dep-2',
        speakerName: 'Dip. Luis Fernando Pardo González',
        speakerRole: 'Presidente de la Mesa Directiva',
        text: 'Muy buenos días a todas y a todos los presentes. Con fundamento en el artículo 36 de la Ley Orgánica del Poder Legislativo del Estado de Nayarit, damos inicio a la Sesión Ordinaria programada para hoy 18 de mayo. Secretaria, sírvase pasar lista de asistencia.',
        keywords: ['Sesión Ordinaria', 'Ley Orgánica', 'Mesa Directiva']
      },
      {
        id: 't2',
        startTime: 48,
        endTime: 120,
        speakerId: 'dep-1',
        speakerName: 'Dip. Alba Cristal Espinoza Peña',
        speakerRole: 'Presidenta de la Comisión de Gobierno',
        text: 'Señor Presidente, informo que existe quórum legal con la presencia de 29 diputadas y diputados. Podemos válidamente sesionar y tomar acuerdos.',
        keywords: ['Quórum', 'Asistencia']
      },
      {
        id: 't3',
        startTime: 125,
        endTime: 280,
        speakerId: 'dep-5',
        speakerName: 'Dip. Laura Inés Rangel Huerta',
        speakerRole: 'Vicepresidenta de Comisión de Hacienda',
        text: 'Pido el uso de la palabra para hacer una observación sobre el dictamen presupuestal. En el rubro de infraestructura hídrica para los municipios del norte de Nayarit, requerimos asegurar partidas claras para las plantas de tratamiento y el subsidio a la tarifa de agua agrícola.',
        keywords: ['Infraestructura', 'Agua Potable', 'Presupuesto', 'Tarifa']
      },
      {
        id: 't4',
        startTime: 285,
        endTime: 420,
        speakerId: 'dep-1',
        speakerName: 'Dip. Alba Cristal Espinoza Peña',
        speakerRole: 'Presidenta de la Comisión de Gobierno',
        text: 'Coincido plenamente con la diputada Laura Rangel. Por ello en la Comisión de Hacienda hemos integrado un transitorio que mandata a la Secretaría de Finanzas asignar una partida presupuestal prioritaria de 45 millones de pesos destinados exclusivamente a saneamiento hídrico.',
        keywords: ['Comisión de Hacienda', 'Saneamiento Hídrico', 'Finanzas']
      }
    ]
  },
  {
    id: 'vid-102',
    title: 'Reunión de la Comisión de Gobernación y Puntos Constitucionales',
    eventType: 'comision',
    commission: 'Gobernación y Puntos Constitucionales',
    date: '2026-05-14',
    time: '10:00 AM',
    duration: '52m',
    durationSeconds: 3120,
    location: 'Sala de Comisiones "Lic. Benito Juárez"',
    description: 'Análisis de la iniciativa de Ley de Gobierno Digital y Firma Electrónica Avanzada para los municipios de Nayarit.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    nextcloudPath: '/respaldo-mp4/2026/05/Comision_Gobernacion_14052026.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=600',
    summary: 'La Comisión aprobó por unanimidad la iniciativa que obliga a los 20 ayuntamientos de Nayarit a contar con trámites 100% digitales y expedición de licencias con firma electrónica oficial.',
    keyTopics: ['Gobierno Digital', 'Firma Electrónica', 'Municipios', 'Gobernación'],
    featuredDeputies: ['dep-1', 'dep-2'],
    transcript: [
      {
        id: 't10',
        startTime: 10,
        endTime: 95,
        speakerId: 'dep-1',
        speakerName: 'Dip. Alba Cristal Espinoza Peña',
        speakerRole: 'Presidenta de la Comisión',
        text: 'Bienvenidos compañeros a esta reunión de la Comisión de Gobernación y Puntos Constitucionales. El punto central del orden del día es la dictaminación de la Ley de Gobierno Digital del Estado de Nayarit.',
        keywords: ['Gobierno Digital', 'Gobernación']
      },
      {
        id: 't11',
        startTime: 100,
        endTime: 210,
        speakerId: 'dep-2',
        speakerName: 'Dip. Luis Fernando Pardo González',
        speakerRole: 'Secretario de la Comisión',
        text: 'Aprobamos este dictamen entendiendo que la digitalización reducirá la burocracia y combatirá la corrupción en la emisión de permisos de construcción y licencias comerciales.',
        keywords: ['Corrupción', 'Licencias', 'Digitalización']
      }
    ]
  },
  {
    id: 'vid-103',
    title: 'Reunión de la Comisión de Educación y Cultura con Autoridades Universitarias',
    eventType: 'comision',
    commission: 'Educación y Cultura',
    date: '2026-05-10',
    time: '12:30 PM',
    duration: '1h 15m',
    durationSeconds: 4500,
    location: 'Sala de Comisiones B',
    description: 'Mesa de trabajo para analizar el financiamiento a la Universidad Autónoma de Nayarit (UAN) y becas de posgrado.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    nextcloudPath: '/respaldo-mp4/2026/05/Comision_Educacion_10052026.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=600',
    summary: 'Se estableció una mesa técnica conjunta entre la Comisión de Educación y la Rectoría de la UAN para blindar los pagos de prestaciones y fortalecer laboratorios de investigación.',
    keyTopics: ['Educación', 'Universidad Autónoma de Nayarit', 'Becas', 'Cultura'],
    featuredDeputies: ['dep-4', 'dep-3'],
    transcript: [
      {
        id: 't20',
        startTime: 15,
        endTime: 130,
        speakerId: 'dep-4',
        speakerName: 'Dip. Francisco Piña Herrera',
        speakerRole: 'Presidente de la Comisión de Educación',
        text: 'La educación superior es la columna vertebral del desarrollo social de Nayarit. No podemos permitir recortes a la educación pública ni retrasos en la nómina de nuestros docentes.',
        keywords: ['Educación', 'UAN', 'Docentes']
      },
      {
        id: 't21',
        startTime: 135,
        endTime: 260,
        speakerId: 'dep-3',
        speakerName: 'Dip. Selene Lorena Cárdenas Pedraza',
        speakerRole: 'Vicepresidenta de la Comisión',
        text: 'Proponemos incluir un fondo especial para estudiantes mujeres en carreras STEM (Ciencias, Tecnología, Ingeniería y Matemáticas) en los municipios de la sierra.',
        keywords: ['Mujeres STEM', 'Becas', 'Sierra']
      }
    ]
  },
  {
    id: 'vid-104',
    title: 'Evento de Patio Central: Foro Estatal "Igualdad, Diversidad y Justicia Social"',
    eventType: 'evento_patio',
    date: '2026-05-05',
    time: '05:00 PM',
    duration: '2h 10m',
    durationSeconds: 7800,
    location: 'Patio Central "Venustiano Carranza" del Congreso del Estado',
    description: 'Foro abierto con colectivos sociales, organismos defensores de Derechos Humanos y representantes de la sociedad civil nayarita.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    nextcloudPath: '/respaldo-mp4/2026/05/Evento_Patio_ForoIgualdad_05052026.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=600',
    summary: 'Diálogo ciudadano en el Patio Central del Congreso donde se recibieron 14 propuestas ciudadanas para la agenda legislativa de inclusión y no discriminación.',
    keyTopics: ['Evento de Patio', 'Derechos Humanos', 'Participación Ciudadana', 'Inclusión'],
    featuredDeputies: ['dep-3', 'dep-6', 'dep-1'],
    transcript: [
      {
        id: 't30',
        startTime: 20,
        endTime: 140,
        speakerId: 'dep-3',
        speakerName: 'Dip. Selene Lorena Cárdenas Pedraza',
        speakerRole: 'Organizadora del Foro',
        text: 'El Patio Central de este histórico Congreso se abre hoy para escuchar todas las voces de Nayarit. La igualdad no es solo un discurso, es una exigencia legal y humana.',
        keywords: ['Patio Central', 'Derechos Humanos', 'Inclusión']
      },
      {
        id: 't31',
        startTime: 145,
        endTime: 290,
        speakerId: 'dep-6',
        speakerName: 'Dip. Rodrigo Polanco Sojo',
        speakerRole: 'Presidente de Comisión de Salud',
        text: 'Desde la perspectiva de la salud pública, la atención inclusiva e integral a grupos en situación de vulnerabilidad es una prioridad ineludible.',
        keywords: ['Salud Pública', 'Inclusión', 'Atención']
      }
    ]
  }
];

export const COMMISSIONS_LIST = [
  'Gobernación y Puntos Constitucionales',
  'Hacienda, Cuenta Pública y Presupuesto',
  'Justicia y Derechos Humanos',
  'Educación y Cultura',
  'Salud y Seguridad Social',
  'Seguridad Pública',
  'Infraestructura y Obras',
  'Turismo y Medio Ambiente',
  'Igualdad de Género y Familia'
];
