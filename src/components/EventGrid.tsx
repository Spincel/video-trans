import React, { useState } from 'react';
import { VideoEvent, EventType, Deputy } from '../types';
import { Video, Calendar, Clock, MapPin, Tag, FileText, Sparkles, ExternalLink, Filter, Search, Users } from 'lucide-react';

interface EventGridProps {
  events: VideoEvent[];
  deputies: Deputy[];
  onSelectEvent: (event: VideoEvent, startTimestamp?: number) => void;
  onSelectDeputy: (deputyId: string) => void;
  onOpenAiSummary: (event: VideoEvent) => void;
}

export const EventGrid: React.FC<EventGridProps> = ({
  events,
  deputies,
  onSelectEvent,
  onSelectDeputy,
  onOpenAiSummary
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EventType | 'all'>('all');
  const [selectedCommission, setSelectedCommission] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const publishedEvents = events.filter((ev) => !ev.status || ev.status === 'published');

  const filteredEvents = publishedEvents.filter((ev) => {
    // Category match
    if (selectedCategory !== 'all' && ev.eventType !== selectedCategory) {
      return false;
    }
    // Commission match
    if (selectedCommission !== 'all' && ev.commission !== selectedCommission) {
      return false;
    }
    // Text search in title or description or key topics
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      const inTitle = ev.title.toLowerCase().includes(q);
      const inDesc = ev.description.toLowerCase().includes(q);
      const inTopics = ev.keyTopics?.some(t => t.toLowerCase().includes(q));
      const inTranscript = ev.transcript.some(t => t.text.toLowerCase().includes(q) || t.speakerName.toLowerCase().includes(q));
      return inTitle || inDesc || inTopics || inTranscript;
    }
    return true;
  });

  const categoryCounts = {
    all: publishedEvents.length,
    sesion: publishedEvents.filter(e => e.eventType === 'sesion').length,
    comision: publishedEvents.filter(e => e.eventType === 'comision').length,
    evento_patio: publishedEvents.filter(e => e.eventType === 'evento_patio').length,
  };

  const commissions = Array.from(
    new Set(publishedEvents.map(e => e.commission).filter(Boolean) as string[])
  );

  return (
    <div className="space-y-6">
      {/* Category Tabs & Filter Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Main Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedCategory === 'all'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>Todas las Transmisiones</span>
              <span className="bg-slate-950/40 text-xs px-1.5 py-0.2 rounded-full font-bold">
                {categoryCounts.all}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('sesion')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedCategory === 'sesion'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>🏛️ Sesiones Plenarias</span>
              <span className="bg-slate-950/40 text-xs px-1.5 py-0.2 rounded-full font-bold">
                {categoryCounts.sesion}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('comision')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedCategory === 'comision'
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>👥 Reuniones de Comisiones</span>
              <span className="bg-slate-950/40 text-xs px-1.5 py-0.2 rounded-full font-bold">
                {categoryCounts.comision}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('evento_patio')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                selectedCategory === 'evento_patio'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>🌳 Eventos de Patio</span>
              <span className="bg-slate-950/40 text-xs px-1.5 py-0.2 rounded-full font-bold">
                {categoryCounts.evento_patio}
              </span>
            </button>
          </div>

          {/* Search Input Filter */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filtrar por tema o diputado..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Secondary Filter: Commission Selection */}
        {commissions.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800 text-xs">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-amber-400" />
              Filtrar por Comisión:
            </span>
            <button
              onClick={() => setSelectedCommission('all')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
                selectedCommission === 'all'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Todas
            </button>
            {commissions.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCommission(c)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition ${
                  selectedCommission === c
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Events Grid Display */}
      {filteredEvents.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <Video className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-200">No se encontraron transmisiones grabadas</h3>
          <p className="text-xs max-w-md mx-auto">
            Prueba ajustando los filtros de categoría o el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => {
            const eventTypeBadges = {
              sesion: { label: 'Sesión Plenaria', bg: 'bg-red-900/80 text-red-200 border-red-700/50' },
              comision: { label: `Comisión: ${ev.commission || 'General'}`, bg: 'bg-blue-900/80 text-blue-200 border-blue-700/50' },
              evento_patio: { label: 'Evento de Patio Central', bg: 'bg-emerald-900/80 text-emerald-200 border-emerald-700/50' }
            };

            const badge = eventTypeBadges[ev.eventType];

            // Match featured deputies
            const featuredList = deputies.filter((d) => ev.featuredDeputies?.includes(d.id));

            return (
              <div
                key={ev.id}
                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition duration-200 flex flex-col group shadow-lg"
              >
                {/* Thumbnail Header with Overlay */}
                <div className="relative aspect-video bg-slate-950 overflow-hidden cursor-pointer" onClick={() => onSelectEvent(ev)}>
                  <img
                    src={ev.thumbnailUrl}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300 opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                  {/* Category Badge */}
                  <span className={`absolute top-2.5 left-2.5 text-[11px] font-semibold px-2.5 py-1 rounded-md border backdrop-blur-md shadow-md ${badge.bg}`}>
                    {badge.label}
                  </span>

                  {/* Duration Tag */}
                  <span className="absolute bottom-2.5 right-2.5 bg-slate-950/90 text-amber-400 font-mono text-[11px] font-bold px-2 py-0.5 rounded border border-slate-700 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {ev.duration}
                  </span>

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 bg-slate-950/40 backdrop-blur-xs">
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition">
                      <Video className="w-6 h-6 ml-0.5 fill-current" />
                    </div>
                  </div>
                </div>

                {/* Event Details Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    {/* Date & Time */}
                    <div className="flex items-center gap-3 text-xs text-amber-400/90 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {ev.date}
                      </span>
                      <span>•</span>
                      <span>{ev.time}</span>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => onSelectEvent(ev)}
                      className="text-sm font-bold text-slate-100 hover:text-amber-400 cursor-pointer transition line-clamp-2 leading-snug"
                    >
                      {ev.title}
                    </h3>

                    {/* Location */}
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-500 flex-shrink-0" />
                      <span className="truncate">{ev.location}</span>
                    </p>

                    {/* Description */}
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>

                  {/* Key Topics */}
                  {ev.keyTopics && ev.keyTopics.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {ev.keyTopics.slice(0, 3).map((topic, i) => (
                        <span key={i} className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded border border-slate-700/60">
                          #{topic}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Featured Deputies */}
                  {featuredList.length > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3 text-blue-400" />
                        Intervenciones:
                      </span>
                      <div className="flex -space-x-1.5">
                        {featuredList.map((dep) => (
                          <img
                            key={dep.id}
                            src={dep.photoUrl}
                            alt={dep.name}
                            title={`${dep.name} (${dep.party})`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectDeputy(dep.id);
                            }}
                            className="w-6 h-6 rounded-full border border-slate-700 object-cover cursor-pointer hover:scale-110 transition"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Nextcloud path indicator */}
                  <div className="text-[10px] font-mono text-slate-500 truncate bg-slate-950/60 px-2 py-1 rounded border border-slate-800 flex items-center justify-between">
                    <span className="truncate">{ev.nextcloudPath}</span>
                    <span className="text-amber-500/80 font-sans ml-1 flex-shrink-0">Nube NAY</span>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => onSelectEvent(ev)}
                      className="flex-1 bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Ver Transmisión y Texto</span>
                    </button>

                    <button
                      onClick={() => onOpenAiSummary(ev)}
                      className="bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-800/60 text-xs font-semibold p-1.5 rounded-lg transition"
                      title="Generar Resumen de la Sesión con IA"
                    >
                      <Sparkles className="w-4 h-4 text-purple-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
