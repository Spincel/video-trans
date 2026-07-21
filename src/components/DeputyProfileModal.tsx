import React from 'react';
import { Deputy, VideoEvent } from '../types';
import { X, ExternalLink, Building, Video, Calendar, Clock, Play, Mail, Phone, Shield } from 'lucide-react';

interface DeputyProfileModalProps {
  deputy: Deputy | null;
  events: VideoEvent[];
  onClose: () => void;
  onSelectEventWithTimestamp: (event: VideoEvent, timestamp: number) => void;
}

export const DeputyProfileModal: React.FC<DeputyProfileModalProps> = ({
  deputy,
  events,
  onClose,
  onSelectEventWithTimestamp
}) => {
  if (!deputy) return null;

  // Gather all speech segments by this deputy
  const speeches: { event: VideoEvent; text: string; startTime: number }[] = [];

  events.forEach((ev) => {
    ev.transcript.forEach((t) => {
      if (t.speakerId === deputy.id || t.speakerName.includes(deputy.name.replace('Dip. ', ''))) {
        speeches.push({ event: ev, text: t.text, startTime: t.startTime });
      }
    });
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full inline-block"
              style={{ backgroundColor: deputy.partyColor }}
            />
            <span className="text-xs font-bold text-amber-400">
              Ficha del Legislador - XXXIV Legislatura
            </span>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Main Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 bg-slate-950 p-5 rounded-2xl border border-slate-800">
            <img
              src={deputy.photoUrl}
              alt={deputy.name}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-slate-700 shadow-md flex-shrink-0"
            />

            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">{deputy.name}</h2>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded text-white"
                  style={{ backgroundColor: deputy.partyColor }}
                >
                  {deputy.party}
                </span>
              </div>

              <p className="text-xs font-medium text-amber-400">{deputy.district}</p>

              {deputy.biography && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  {deputy.biography}
                </p>
              )}

              {/* Official Link */}
              <div className="pt-2">
                <a
                  href={deputy.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg transition"
                >
                  <span>Página Oficial en Congreso de Nayarit</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Commissions Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-amber-400" />
              Comisiones Legislativas a las que Pertenece:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {deputy.commissions.map((c, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs"
                >
                  <span className="text-slate-200 font-medium truncate pr-2">{c.name}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      c.role === 'Presidente'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : c.role === 'Vicepresidente'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {c.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Speech Interventions History */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-amber-400" />
                Intervenciones registradas en transmisiones ({speeches.length}):
              </h3>
            </div>

            {speeches.length === 0 ? (
              <div className="bg-slate-950 p-6 rounded-xl text-center text-xs text-slate-500">
                Aún no hay transcripciones asociadas a este diputado en los videos cargados.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {speeches.map((sp, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-xs space-y-2 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center justify-between text-[11px] text-amber-400">
                      <span className="font-semibold text-slate-200 truncate max-w-md">
                        {sp.event.title}
                      </span>
                      <span className="font-mono text-amber-400 font-bold bg-slate-900 px-1.5 py-0.2 rounded">
                        {formatTime(sp.startTime)}
                      </span>
                    </div>

                    <blockquote className="text-slate-300 text-xs italic leading-relaxed border-l-2 border-amber-500/80 pl-2">
                      "{sp.text}"
                    </blockquote>

                    <button
                      onClick={() => {
                        onClose();
                        onSelectEventWithTimestamp(sp.event, sp.startTime);
                      }}
                      className="bg-amber-600 hover:bg-amber-500 text-slate-950 text-[11px] font-bold px-2.5 py-1 rounded transition flex items-center gap-1 ml-auto"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Reproducir Video en este segundo</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
