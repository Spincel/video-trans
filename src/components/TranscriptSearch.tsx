import React, { useState, useMemo } from 'react';
import { VideoEvent, Deputy, TranscriptSegment } from '../types';
import { Search, FileText, Video, Play, Filter, Calendar, Users, ArrowRight, Sparkles, ExternalLink } from 'lucide-react';

interface TranscriptSearchProps {
  events: VideoEvent[];
  deputies: Deputy[];
  onSelectEventWithTimestamp: (event: VideoEvent, timestamp: number) => void;
  onSelectDeputy: (deputyId: string) => void;
  initialQuery?: string;
}

export const TranscriptSearch: React.FC<TranscriptSearchProps> = ({
  events,
  deputies,
  onSelectEventWithTimestamp,
  onSelectDeputy,
  initialQuery = ''
}) => {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [speakerFilter, setSpeakerFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Format seconds to HH:MM:SS or MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    if (mins >= 60) {
      const hrs = Math.floor(mins / 60);
      const remMins = mins % 60;
      return `${hrs}:${remMins < 10 ? '0' : ''}${remMins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Compute matching transcript segments across all events
  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];

    const query = searchTerm.toLowerCase().trim();
    const results: { event: VideoEvent; segment: TranscriptSegment; deputy?: Deputy }[] = [];

    const publishedEvents = events.filter((e) => !e.status || e.status === 'published');

    publishedEvents.forEach((event) => {
      if (categoryFilter !== 'all' && event.eventType !== categoryFilter) return;

      event.transcript.forEach((segment) => {
        // Speaker filter check
        if (speakerFilter !== 'all' && segment.speakerId !== speakerFilter) return;

        const textMatch = segment.text.toLowerCase().includes(query);
        const speakerMatch = segment.speakerName.toLowerCase().includes(query);
        const keywordMatch = segment.keywords?.some(k => k.toLowerCase().includes(query));

        if (textMatch || speakerMatch || keywordMatch) {
          const deputy = deputies.find(d => d.id === segment.speakerId);
          results.push({ event, segment, deputy });
        }
      });
    });

    return results;
  }, [searchTerm, speakerFilter, categoryFilter, events, deputies]);

  // Helper function to highlight keywords in text
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={index} className="bg-amber-400 text-slate-950 font-semibold px-1 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Search className="w-5 h-5 text-amber-400" />
            Búsqueda Rápida en Transcripciones
          </h2>
          <p className="text-xs text-slate-400">
            Escribe una palabra clave o nombre de diputado para encontrar las intervenciones exactas y reproducir el video en el segundo preciso.
          </p>
        </div>

        {/* Input Bar */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-amber-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Ej. 'Agua Potable', 'Presupuesto', 'UAN', 'Gobernación'..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/90 rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition shadow-inner"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3 text-xs text-slate-400 hover:text-white"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-800 text-xs">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Categoría:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todas las Categorías</option>
              <option value="sesion">Sesiones Plenarias</option>
              <option value="comision">Reuniones de Comisiones</option>
              <option value="evento_patio">Eventos de Patio</option>
            </select>
          </div>

          {/* Speaker/Deputy Filter */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Orador / Diputado:</span>
            <select
              value={speakerFilter}
              onChange={(e) => setSpeakerFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todos los Oradores</option>
              {deputies.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  {dep.name} ({dep.party})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Suggestions */}
          <div className="flex items-center gap-1.5 ml-auto text-[11px]">
            <span className="text-slate-500">Sugerencias:</span>
            {['Presupuesto', 'Agua Potable', 'Educación', 'Gobernación', 'Firma Electrónica'].map((sug) => (
              <button
                key={sug}
                onClick={() => setSearchTerm(sug)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-[10px] transition"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Section */}
      {searchTerm.trim() === '' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-3">
          <FileText className="w-12 h-12 text-amber-500/50 mx-auto" />
          <h3 className="text-base font-bold text-slate-200">Buscador en Transcripciones Oficiales</h3>
          <p className="text-xs max-w-md mx-auto text-slate-400">
            Ingresa una palabra clave en la barra superior para buscar en las transcripciones en texto de todas las transmisiones almacenadas.
          </p>
        </div>
      ) : searchResults.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-400 space-y-2">
          <p className="text-sm font-semibold text-slate-300">
            No se encontraron coincidencia para "{searchTerm}"
          </p>
          <p className="text-xs">Informa si deseas buscar mediante el Asistente IA Gemini.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <p>
              Se encontraron <strong className="text-amber-400">{searchResults.length}</strong> intervenciones relacionadas con "{searchTerm}"
            </p>
          </div>

          <div className="space-y-3">
            {searchResults.map(({ event, segment, deputy }) => (
              <div
                key={`${event.id}-${segment.id}`}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition duration-200 flex flex-col md:flex-row items-start justify-between gap-4 shadow-md group"
              >
                {/* Left Section: Speaker Info & Transcript */}
                <div className="space-y-2 flex-1">
                  {/* Event & Speaker Badge Header */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {/* Speaker Badge */}
                    <div className="flex items-center gap-2 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                      {deputy ? (
                        <img
                          src={deputy.photoUrl}
                          alt={deputy.name}
                          className="w-5 h-5 rounded-full object-cover border border-slate-700"
                        />
                      ) : (
                        <Users className="w-4 h-4 text-amber-400" />
                      )}
                      <span
                        onClick={() => deputy && onSelectDeputy(deputy.id)}
                        className={`font-semibold ${deputy ? 'text-amber-300 hover:underline cursor-pointer' : 'text-slate-200'}`}
                      >
                        {segment.speakerName}
                      </span>
                      {deputy && (
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.2 rounded text-white"
                          style={{ backgroundColor: deputy.partyColor }}
                        >
                          {deputy.party}
                        </span>
                      )}
                    </div>

                    <span className="text-slate-600">•</span>

                    {/* Video Event Title */}
                    <span className="text-slate-400 flex items-center gap-1">
                      <Video className="w-3.5 h-3.5 text-slate-500" />
                      <strong className="text-slate-300">{event.title}</strong>
                    </span>

                    <span className="text-slate-600">•</span>

                    {/* Date */}
                    <span className="text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {event.date}
                    </span>
                  </div>

                  {/* Transcript Content with Highlighted Search */}
                  <blockquote className="bg-slate-950/60 border-l-2 border-amber-500/80 p-3 rounded-r-lg text-xs text-slate-200 leading-relaxed italic">
                    "{highlightText(segment.text, searchTerm)}"
                  </blockquote>

                  {/* Keywords */}
                  {segment.keywords && (
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-1">
                      <span className="text-slate-500">Etiquetas:</span>
                      {segment.keywords.map((kw, i) => (
                        <span key={i} className="bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Section: Timecode Jump Action */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2 border-t md:border-t-0 border-slate-800 pt-2 md:pt-0">
                  <div className="text-left md:text-right">
                    <div className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                      <Play className="w-3 h-3 fill-current text-amber-400" />
                      <span>{formatTime(segment.startTime)}</span>
                    </div>
                    <div className="text-[10px] text-slate-500">Marca de tiempo</div>
                  </div>

                  <button
                    onClick={() => onSelectEventWithTimestamp(event, segment.startTime)}
                    className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition shadow-sm active:scale-95"
                  >
                    <span>Ir a Minuto Exacto</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
