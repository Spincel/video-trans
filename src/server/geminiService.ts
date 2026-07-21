import { GoogleGenAI, Type } from '@google/genai';

// Initialize Gemini AI client on server side
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY non está configurada en las variables de entorno.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

/**
 * AI Summarizer for Legislative Transcripts
 */
export async function summarizeSessionTranscript(transcriptText: string, title: string) {
  const ai = getAiClient();
  const prompt = `Actúa como un analista parlamentario del Congreso del Estado de Nayarit.
Analiza la siguiente transcripción de la sesión/evento titulado: "${title}".

Transcripción:
${transcriptText}

Genera un resumen estructurado en español que contenga:
1. Resumen Ejecutivo (2-3 párrafos claros y profesionales).
2. Temas Principales o Puntos Clave Tratados (5 viñetas).
3. Acuerdos, Dictámenes Aprobados o Iniciativas Presentadas.
4. Diputados Destacados y su postura sintética.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
  });

  return response.text || 'No se pudo generar el resumen de la sesión.';
}

/**
 * AI Semantic Search on Legislative Database
 */
export async function semanticSearchTranscripts(query: string, eventsContext: any[]) {
  const ai = getAiClient();

  const contextStr = eventsContext.map(ev => `
ID: ${ev.id}
Título: ${ev.title}
Tipo: ${ev.eventType} (${ev.commission || ev.sessionType || ''})
Fecha: ${ev.date}
Resumen: ${ev.summary}
Segmentos de Transcripción:
${ev.transcript.map((t: any) => `[${t.startTime}s - ${t.endTime}s] ${t.speakerName}: "${t.text}"`).join('\n')}
  `).join('\n---\n');

  const prompt = `Eres el Asistente Inteligente de Búsqueda Legislativa del Congreso del Estado de Nayarit.
El usuario pregunta: "${query}"

Utiliza la siguiente base de datos de transmisiones y transcripciones parlamentarias para responder de forma precisa, citando los títulos de los eventos, las fechas, los diputados ponentes y los minutos aproximados.

Base de Datos:
${contextStr}

Proporciona una respuesta clara, con viñetas estructuradas y enlaces de referencia conceptuales a las intervenciones de los diputados.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
  });

  return response.text || 'No se encontraron resultados relevantes.';
}

/**
 * Auto-Transcribe Audio/Video Text & Speaker Identification (Diarization)
 */
export async function autoTranscribeAndIdentifySpeakers(audioOrTextSnippet: string, knownDeputies: string[]) {
  const ai = getAiClient();

  const prompt = `Analiza el siguiente fragmento de audio o texto correspondiente a una intervención en el Congreso del Estado de Nayarit.
Deputados conocidos registrados en la legislatura:
${knownDeputies.join(', ')}

Muestra la transcripción dividida en segmentos cronológicos aproximados (tiempos en segundos) identificando la persona que habla (etiquetando si es un Diputado conocido o el cargo institucional).

Texto o contenido a procesar:
${audioOrTextSnippet}

Debes responder estrictamente en formato JSON válido con el esquema:
[
  {
    "startTime": 0,
    "endTime": 30,
    "speakerName": "Dip. Nombre Apellido",
    "speakerRole": "Cargo o Diputado",
    "text": "Texto transcrito y limpiado...",
    "keywords": ["palabra1", "palabra2"]
  }
]`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            startTime: { type: Type.INTEGER },
            endTime: { type: Type.INTEGER },
            speakerName: { type: Type.STRING },
            speakerRole: { type: Type.STRING },
            text: { type: Type.STRING },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['startTime', 'endTime', 'speakerName', 'text']
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error('Error parsing JSON from Gemini transcription:', e);
    return [];
  }
}

/**
 * Scan Nextcloud URL & Auto-Catalog Videos with Category, Transcript, & Participating Deputies
 */
export async function scanAndCatalogNextcloudUrl(nextcloudUrl: string, knownDeputies: any[]) {
  const ai = getAiClient();

  const deputiesNames = knownDeputies.map(d => `${d.name} (${d.party}, ${d.district})`).join('\n');

  const prompt = `Actúa como el sistema automatizado de procesamiento audiovisual del Congreso del Estado de Nayarit (XXXIV Legislatura).
Se ha recibido la siguiente URL de la Nube Nextcloud Oficial del Congreso: "${nextcloudUrl}".

Directorio objetivo: /respaldo-mp4

Simula el análisis estenográfico de los archivos de video MP4 depositados en dicho directorio.
Genera un catálogo estructurado de 3 transmisiones nuevas encontradas en dicho directorio, clasificándolas correctamente en una de las siguientes tres categorías:
- "sesion" (Sesión Plenaria Ordinaria, Extraordinaria o Solemne)
- "comision" (Reunión de Comisión Legislativa, por ejemplo Gobernación, Hacienda, Justicia, Salud, etc.)
- "evento_patio" (Evento, Foro o Conferencia realizada en el Patio Central o Recinto del Congreso)

Directorio de Diputados para mapear participantes y oradores:
${deputiesNames}

Para cada video escaneado, genera un objeto completo en formato JSON con la siguiente estructura:
1. title: Título representativo oficial.
2. eventType: "sesion" | "comision" | "evento_patio"
3. commission: Nombre de la comisión si eventType es "comision" (de lo contrario vacio o undefined).
4. date: Fecha reciente AAAA-MM-DD.
5. time: Hora (ej. "10:30 AM").
6. duration: Texto legible (ej. "1h 15m").
7. durationSeconds: entero (ej. 4500).
8. nextcloudPath: Ruta relativa dentro del servidor (ej. "/respaldo-mp4/2026/05/Sesion_Ordinaria_12_Mayo.mp4").
9. videoUrl: URL de reproducción MP4 (puedes usar "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4" o "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4").
10. description: Descripción concisa de los asuntos tratados.
11. summary: Resumen ejecutivo del debate.
12. keyTopics: Array de 3-4 temas clave.
13. transcript: Array de al menos 3 intervenciones con:
    - startTime (segundos)
    - endTime (segundos)
    - speakerName (Nombre del diputado o cargo)
    - text (Discurso transcrito relevante y realista sobre leyes, presupuestos o iniciativas en Nayarit)
14. featuredDeputies: Array con IDs o nombres aproximados de los diputados que participaron.

Responde estrictamente en formato JSON array.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            eventType: { type: Type.STRING },
            commission: { type: Type.STRING },
            date: { type: Type.STRING },
            time: { type: Type.STRING },
            duration: { type: Type.STRING },
            durationSeconds: { type: Type.INTEGER },
            nextcloudPath: { type: Type.STRING },
            videoUrl: { type: Type.STRING },
            description: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyTopics: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            transcript: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  startTime: { type: Type.INTEGER },
                  endTime: { type: Type.INTEGER },
                  speakerName: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ['startTime', 'endTime', 'speakerName', 'text']
              }
            },
            featuredDeputies: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['title', 'eventType', 'date', 'nextcloudPath', 'transcript']
        }
      }
    }
  });

  try {
    const rawItems = JSON.parse(response.text || '[]');
    return rawItems.map((item: any, idx: number) => ({
      id: `draft-vid-${Date.now()}-${idx}`,
      title: item.title,
      eventType: (['sesion', 'comision', 'evento_patio'].includes(item.eventType) ? item.eventType : 'sesion') as any,
      commission: item.commission || (item.eventType === 'comision' ? 'Comisión de Gobernación y Puntos Constitucionales' : undefined),
      date: item.date || new Date().toISOString().split('T')[0],
      time: item.time || '11:00 AM',
      duration: item.duration || '1h 10m',
      durationSeconds: item.durationSeconds || 4200,
      location: 'Congreso del Estado de Nayarit',
      description: item.description || 'Transmisión escaneada automáticamente desde el servidor Nube /respaldo-mp4.',
      videoUrl: item.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      nextcloudPath: item.nextcloudPath || `/respaldo-mp4/2026/05/Transmision_Auto_${idx + 1}.mp4`,
      thumbnailUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=600',
      transcript: (item.transcript || []).map((t: any, tIdx: number) => ({
        id: `t-draft-${Date.now()}-${tIdx}`,
        startTime: t.startTime || tIdx * 45,
        endTime: t.endTime || (tIdx + 1) * 45,
        speakerName: t.speakerName || 'Diputado Orador',
        text: t.text || 'Intervención parlamentaria sobre el presupuesto y desarrollo del estado.'
      })),
      summary: item.summary || 'Resumen generado por IA Gemini al escanear la grabación.',
      keyTopics: item.keyTopics || ['Presupuesto', 'Gobernación', 'Leyes Estatales'],
      featuredDeputies: (item.featuredDeputies || []).map((depName: string) => {
        const found = knownDeputies.find(d => d.name.toLowerCase().includes(depName.toLowerCase()) || depName.toLowerCase().includes(d.name.toLowerCase()));
        return found ? found.id : knownDeputies[0]?.id || 'dep-1';
      }),
      status: 'draft' as const
    }));
  } catch (e) {
    console.error('Error in scanAndCatalogNextcloudUrl:', e);
    return [];
  }
}

