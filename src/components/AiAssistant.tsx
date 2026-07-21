import React, { useState } from 'react';
import { VideoEvent, Deputy } from '../types';
import { Sparkles, Search, FileText, Users, Bot, Send, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';

interface AiAssistantProps {
  events: VideoEvent[];
  deputies: Deputy[];
  onSelectEventWithTimestamp: (event: VideoEvent, timestamp: number) => void;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({
  events,
  deputies,
  onSelectEventWithTimestamp
}) => {
  const [activeAiTool, setActiveAiTool] = useState<'search' | 'transcribe'>('search');

  // Search state
  const [query, setQuery] = useState('');
  const [searchResponse, setSearchResponse] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Transcribe state
  const [rawTextSnippet, setRawTextSnippet] = useState('');
  const [transcribedSegments, setTranscribedSegments] = useState<any[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Handle AI Search
  const handleAiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchResponse(null);

    try {
      const res = await fetch('/api/ai/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, events })
      });
      const data = await res.json();
      if (data.answer) {
        setSearchResponse(data.answer);
      } else {
        setSearchResponse('No se obtuvo respuesta.');
      }
    } catch (err: any) {
      console.error('Error in AI Search:', err);
      setSearchResponse('Error de conexión al servidor de Inteligencia Artificial Gemini.');
    } finally {
      setIsSearching(false);
    }
  };

  // Handle AI Auto-Transcribe & Diarization
  const handleAiTranscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawTextSnippet.trim()) return;

    setIsTranscribing(true);
    setTranscribedSegments([]);

    try {
      const deputyNames = deputies.map(d => d.name);
      const res = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textSnippet: rawTextSnippet, knownDeputies: deputyNames })
      });
      const data = await res.json();
      if (data.segments && Array.isArray(data.segments)) {
        setTranscribedSegments(data.segments);
      }
    } catch (err) {
      console.error('Error in AI transcribe:', err);
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 border border-purple-800/50 rounded-2xl p-6 space-y-4 shadow-xl text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-900/60 border border-purple-500/40 flex items-center justify-center text-purple-300">
            <Sparkles className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Asistente de Inteligencia Artificial Gemini
              <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-semibold">
                Gemini 3.6 Flash
              </span>
            </h2>
            <p className="text-xs text-purple-200/80">
              Búsqueda semántica inteligente en el diario de debates y autotranscripción con diarización de oradores.
            </p>
          </div>
        </div>

        {/* Tool selector */}
        <div className="flex items-center gap-2 pt-2 border-t border-purple-900/60">
          <button
            onClick={() => setActiveAiTool('search')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeAiTool === 'search'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Consultas y Búsqueda Semántica</span>
          </button>

          <button
            onClick={() => setActiveAiTool('transcribe')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeAiTool === 'transcribe'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-purple-300" />
            <span>Transcriptor e Identificador de Oradores</span>
          </button>
        </div>
      </div>

      {/* Tool 1: AI Search & Q&A */}
      {activeAiTool === 'search' && (
        <div className="space-y-6">
          <form onSubmit={handleAiSearch} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <label className="block text-xs font-bold text-slate-200">
              Pregunta cualquier tema discutido en el Congreso del Estado de Nayarit:
            </label>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ej. '¿Qué acuerdos se tomaron sobre el presupuesto para agua potable?' o '¿Qué comisiones preside la diputada Alba Cristal?'"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />

              <button
                type="submit"
                disabled={isSearching}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-md"
              >
                {isSearching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analizando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Consultar IA</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick prompts */}
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-slate-500">Ejemplos:</span>
              {[
                '¿Qué reformas aprobó la comisión de gobernación?',
                '¿Qué diputado habló sobre becas de educación superior?',
                '¿Cuáles son los eventos realizados en el Patio Central?'
              ].map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQuery(p)}
                  className="bg-slate-800 hover:bg-slate-700 text-purple-300 px-2.5 py-1 rounded-lg transition"
                >
                  {p}
                </button>
              ))}
            </div>
          </form>

          {/* AI Answer Display */}
          {searchResponse && (
            <div className="bg-slate-900 border border-purple-800/40 rounded-2xl p-6 space-y-3 shadow-xl">
              <h3 className="text-xs font-bold text-purple-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Respuesta del Asistente Gemini:
              </h3>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                {searchResponse}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tool 2: Auto-Transcribe & Speaker Diarization */}
      {activeAiTool === 'transcribe' && (
        <div className="space-y-6">
          <form onSubmit={handleAiTranscribe} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-200">
                Pega el texto de un audio o notas de estenografía parlamentaria:
              </h3>
              <p className="text-[11px] text-slate-400">
                La Inteligencia Artificial de Gemini procesará el texto, separará los fragmentos por oradores y etiquetará automáticamente a los Diputados conocidos.
              </p>
            </div>

            <textarea
              rows={5}
              placeholder="Ej. 'Damos inicio a la reunión. Habla la diputada Selene Cárdenas sobre el fondo para mujeres en la sierra... responde el diputado Francisco Piña apoyando la propuesta...'"
              value={rawTextSnippet}
              onChange={(e) => setRawTextSnippet(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 leading-relaxed"
            />

            <button
              type="submit"
              disabled={isTranscribing}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2 shadow-md ml-auto"
            >
              {isTranscribing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Identificando Hablantes con IA...</span>
                </>
              ) : (
                <>
                  <Bot className="w-4 h-4" />
                  <span>Procesar y Etiquetar Oradores</span>
                </>
              )}
            </button>
          </form>

          {/* Transcribed Segments */}
          {transcribedSegments.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-bold text-amber-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Resultado de Transcripción con Etiquetado de Diputados:
              </h3>

              <div className="space-y-3">
                {transcribedSegments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-400" />
                        {seg.speakerName} ({seg.speakerRole || 'Diputado/Orador'})
                      </span>
                      <span className="font-mono text-slate-500 text-[10px]">
                        [{seg.startTime}s - {seg.endTime}s]
                      </span>
                    </div>

                    <p className="text-slate-200 leading-relaxed">{seg.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
