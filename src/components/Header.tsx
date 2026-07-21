import React from 'react';
import { Video, FileText, Users, Cloud, Sparkles, ExternalLink, Search, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  totalEvents: number;
  totalDeputies: number;
  onOpenNextcloud: () => void;
  quickSearchQuery: string;
  setQuickSearchQuery: (q: string) => void;
  onSelectTab: (tab: string) => void;
  onAddVideoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  totalEvents,
  totalDeputies,
  onOpenNextcloud,
  quickSearchQuery,
  setQuickSearchQuery,
  onSelectTab,
  onAddVideoClick
}) => {
  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSearchQuery.trim()) {
      onSelectTab('transcripts');
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      {/* Top Banner with Official Colors of Congress of Nayarit */}
      <div className="bg-gradient-to-r from-red-900 via-amber-900 to-slate-900 px-4 py-1.5 text-xs font-medium flex flex-wrap items-center justify-between text-amber-200/90 border-b border-amber-900/40">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-white tracking-wide">CONGRESO DEL ESTADO DE NAYARIT</span>
          <span className="text-amber-300/60">|</span>
          <span>XXXIV LEGISLATURA</span>
          <span className="hidden md:inline text-amber-300/60">|</span>
          <span className="hidden md:inline text-slate-300">Sistema Oficial de Transmisiones y Transcripciones</span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition flex items-center gap-1 bg-amber-950/60 hover:bg-amber-900 px-2 py-0.5 rounded border border-amber-700/40 text-amber-200"
            title="Abrir directorio de respaldos MP4 en Nube de Gobierno"
          >
            <Cloud className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono text-[11px]">nube.congresonayarit.gob.mx/respaldo-mp4</span>
            <ExternalLink className="w-3 h-3 text-amber-400" />
          </a>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Logo and Brand Title */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab('events')}>
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-800 to-slate-950 border border-amber-500/30 flex items-center justify-center shadow-inner text-amber-400 font-black text-xl tracking-tighter">
            <Video className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Videoteca y Transcripciones
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                IA Congreso
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Sesiones, Comisiones y Eventos de Patio con Búsqueda en Transcripciones
            </p>
          </div>
        </div>

        {/* Global Quick Search Bar */}
        <form onSubmit={handleQuickSearchSubmit} className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Buscar palabra clave en transcripciones..."
            value={quickSearchQuery}
            onChange={(e) => setQuickSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
          {quickSearchQuery && (
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-semibold px-2 py-0.5 rounded transition"
            >
              Buscar
            </button>
          )}
        </form>

        {/* Stats & Actions */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-3 text-xs text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-red-400" />
              <span className="font-bold text-white">{totalEvents}</span>
              <span className="text-slate-400">videos</span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-bold text-white">{totalDeputies}</span>
              <span className="text-slate-400">diputados</span>
            </div>
          </div>

          <button
            onClick={onAddVideoClick}
            className="bg-gradient-to-r from-red-700 to-amber-700 hover:from-red-600 hover:to-amber-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-500/30 shadow-sm flex items-center gap-1.5 transition active:scale-95"
          >
            <Video className="w-3.5 h-3.5" />
            <span>+ Registrar Video</span>
          </button>

          <button
            onClick={() => onSelectTab('admin')}
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 transition active:scale-95"
            title="Abrir Espacio de Administración Exclusivo"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Espacio Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};
