import React, { useState } from 'react';
import { Deputy, VideoEvent } from '../types';
import { Users, ExternalLink, Shield, Plus, Search, Video, Mail, Phone, Building, ChevronRight } from 'lucide-react';

interface DeputiesCatalogProps {
  deputies: Deputy[];
  events: VideoEvent[];
  onSelectDeputyDetail: (deputy: Deputy) => void;
  onOpenAddDeputyModal: () => void;
  onSelectEventWithTimestamp: (event: VideoEvent, timestamp: number) => void;
}

export const DeputiesCatalog: React.FC<DeputiesCatalogProps> = ({
  deputies,
  events,
  onSelectDeputyDetail,
  onOpenAddDeputyModal,
  onSelectEventWithTimestamp
}) => {
  const [partyFilter, setPartyFilter] = useState<string>('all');
  const [commissionFilter, setCommissionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const parties = Array.from(new Set(deputies.map((d) => d.party)));

  const filteredDeputies = deputies.filter((dep) => {
    if (partyFilter !== 'all' && dep.party !== partyFilter) return false;
    if (
      commissionFilter !== 'all' &&
      !dep.commissions.some((c) => c.name === commissionFilter)
    )
      return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = dep.name.toLowerCase().includes(q);
      const matchDistrict = dep.district.toLowerCase().includes(q);
      const matchCommission = dep.commissions.some((c) =>
        c.name.toLowerCase().includes(q)
      );
      return matchName || matchDistrict || matchCommission;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              Catálogo Oficial de Diputadas y Diputados - Nayarit
            </h2>
            <p className="text-xs text-slate-400">
              Directorio legislativo de la XXXIV Legislatura con fotografía, comisiones a las que pertenecen, enlace a página web oficial e intervenciones en video.
            </p>
          </div>

          <button
            onClick={onOpenAddDeputyModal}
            className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 transition shadow-md self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ Agregar Diputado al Catálogo</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por nombre o distrito..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Party Filter */}
          <div>
            <select
              value={partyFilter}
              onChange={(e) => setPartyFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todos los Grupos Parlamentarios</option>
              {parties.map((party) => (
                <option key={party} value={party}>
                  {party}
                </option>
              ))}
            </select>
          </div>

          {/* Commission Filter */}
          <div>
            <select
              value={commissionFilter}
              onChange={(e) => setCommissionFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todas las Comisiones</option>
              <option value="Gobernación y Puntos Constitucionales">Gobernación y Puntos Constitucionales</option>
              <option value="Hacienda, Cuenta Pública y Presupuesto">Hacienda y Presupuesto</option>
              <option value="Justicia y Derechos Humanos">Justicia y Derechos Humanos</option>
              <option value="Educación y Cultura">Educación y Cultura</option>
              <option value="Salud y Seguridad Social">Salud y Seguridad Social</option>
              <option value="Igualdad de Género y Familia">Igualdad de Género</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Deputies Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDeputies.map((deputy) => {
          // Count total speech segments across events for this deputy
          let speechCount = 0;
          events.forEach((ev) => {
            ev.transcript.forEach((t) => {
              if (t.speakerId === deputy.id || t.speakerName.includes(deputy.name.replace('Dip. ', ''))) {
                speechCount++;
              }
            });
          });

          return (
            <div
              key={deputy.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition duration-200 flex flex-col justify-between shadow-lg group"
            >
              <div className="p-5 space-y-4">
                {/* Photo & Basic Info Header */}
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <img
                      src={deputy.photoUrl}
                      alt={deputy.name}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-slate-700 shadow-md group-hover:scale-105 transition duration-300"
                    />
                    {/* Party Badge */}
                    <span
                      className="absolute -bottom-2 -right-1 text-[10px] font-bold px-2 py-0.5 rounded-full text-white shadow-md border border-slate-900"
                      style={{ backgroundColor: deputy.partyColor }}
                    >
                      {deputy.party}
                    </span>
                  </div>

                  <div className="space-y-1 flex-1">
                    <h3 className="text-sm font-bold text-slate-100 group-hover:text-amber-400 transition leading-tight">
                      {deputy.name}
                    </h3>
                    <p className="text-[11px] text-amber-300/90 font-medium">
                      {deputy.district}
                    </p>
                    {deputy.title && (
                      <p className="text-[10px] text-slate-400 line-clamp-1">
                        {deputy.title}
                      </p>
                    )}
                  </div>
                </div>

                {/* Commissions List */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-amber-400" />
                    Comisiones a las que Pertenece:
                  </span>
                  <div className="space-y-1.5">
                    {deputy.commissions.map((c, i) => (
                      <div
                        key={i}
                        className="bg-slate-950/80 border border-slate-800/80 rounded-lg px-2.5 py-1.5 text-xs flex items-center justify-between"
                      >
                        <span className="text-slate-200 text-[11px] font-medium truncate pr-2">
                          {c.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                            c.role === 'Presidente'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : c.role === 'Vicepresidente'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                              : c.role === 'Secretario'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {c.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Participation stats badge */}
                <div className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Intervenciones registradas:</span>
                  <span className="text-amber-400 font-bold font-mono bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/50">
                    {speechCount} intervenciones
                  </span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 bg-slate-950/80 border-t border-slate-800/80 flex items-center gap-2">
                {/* Official Website Link */}
                <a
                  href={deputy.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition border border-slate-700"
                  title="Visitar página web oficial del Congreso de Nayarit"
                >
                  <span>Página Oficial</span>
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                </a>

                {/* View Speeches Profile Modal */}
                <button
                  onClick={() => onSelectDeputyDetail(deputy)}
                  className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 transition"
                >
                  <span>Ver Ficha</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
