import React, { useState, useRef, useEffect } from 'react';
import { VideoEvent, Deputy, TranscriptSegment } from '../types';
import { X, Play, Pause, Clock, Users, FileText, Sparkles, Download, Copy, ExternalLink, Cloud, Check, Search, MapPin, Calendar } from 'lucide-react';

interface VideoDetailModalProps {
  event: VideoEvent | null;
  deputies: Deputy[];
  initialTimestamp?: number;
  onClose: () => void;
  onSelectDeputy: (deputyId: string) => void;
}

export const VideoDetailModal: React.FC<VideoDetailModalProps> = ({
  event,
  deputies,
  initialTimestamp = 0,
  onClose,
  onSelectDeputy
}) => {
  if (!event) return null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeTab, setActiveTab] = useState<'transcript' | 'summary' | 'speakers' | 'cloud'>('transcript');
  const [currentTime, setCurrentTime] = useState<number>(initialTimestamp);
  const [transcriptSearch, setTranscriptSearch] = useState<string>('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [aiSummary, setAiSummary] = useState<string>(event.summary || '');
  const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(false);

  // Auto seek when initial timestamp provided
  useEffect(() => {
    if (videoRef.current && initialTimestamp > 0) {
      videoRef.current.currentTime = initialTimestamp;
      videoRef.current.play().catch(() => {});
    }
  }, [initialTimestamp, event]);

  // Track video time updates to highlight active transcript line
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  // Jump player to specific timestamp
  const seekTo = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play().catch(() => {});
      setCurrentTime(seconds);
    }
  };

  // Format seconds to MM:SS or HH:MM:SS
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

  // Filter transcript segments by search
  const filteredTranscript = event.transcript.filter((t) => {
    if (!transcriptSearch.trim()) return true;
    const q = transcriptSearch.toLowerCase();
    return t.text.toLowerCase().includes(q) || t.speakerName.toLowerCase().includes(q);
  });

  // Generate AI Summary if requested
  const handleGenerateAiSummary = async () => {
    setIsLoadingSummary(true);
    try {
      const fullText = event.transcript.map(t => `${t.speakerName}: ${t.text}`).join('\n');
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcriptText: fullText, title: event.title })
      });
      const data = await res.json();
      if (data.summary) {
        setAiSummary(data.summary);
      }
    } catch (e) {
      console.error('Error generating AI summary:', e);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  // Download transcript as text file
  const downloadTranscriptTxt = () => {
    const lines = event.transcript.map(
      (t) => `[${formatTime(t.startTime)}] ${t.speakerName}: ${t.text}`
    );
    const blob = new Blob([`CONGRESO DEL ESTADO DE NAYARIT\nTRANSMISIÓN: ${event.title}\nFECHA: ${event.date}\n\n` + lines.join('\n\n')], {
      type: 'text/plain;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Transcripcion_${event.id}.txt`;
    link.click();
  };

  // Copy quote with timestamp
  const copyQuote = (segment: TranscriptSegment, index: number) => {
    const text = `"${segment.text}" - ${segment.speakerName} (${formatTime(segment.startTime)} min en ${event.title})`;
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="bg-amber-600/20 text-amber-300 border border-amber-500/30 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {event.eventType === 'sesion' ? 'Sesión Plenaria' : event.eventType === 'comision' ? `Comisión: ${event.commission}` : 'Evento de Patio'}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-white truncate max-w-xl">
              {event.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Grid with Video Player + Right Panel */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left Column: Video Player & Event Info (7 cols) */}
          <div className="lg:col-span-7 bg-slate-950 p-4 border-r border-slate-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              {/* HTML5 Video Player */}
              <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 shadow-xl">
                <video
                  ref={videoRef}
                  src={event.videoUrl}
                  controls
                  onTimeUpdate={handleTimeUpdate}
                  poster={event.thumbnailUrl}
                  className="w-full h-full object-contain"
                >
                  Tu navegador no soporta el reproductor de video HTML5.
                </video>
              </div>

              {/* Event Metadata */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3 text-xs text-amber-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {event.date} ({event.time})
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Duración: {event.duration}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {event.description}
                </p>

                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  <span>{event.location}</span>
                </p>
              </div>
            </div>

            {/* Nextcloud path notice */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="text-slate-300 font-medium">Respaldo MP4 Nube Oficial:</span>
                  <div className="text-[10px] text-slate-400 font-mono">{event.nextcloudPath}</div>
                </div>
              </div>
              <a
                href="https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-[11px] font-semibold px-2.5 py-1 rounded transition flex items-center gap-1"
              >
                <span>Nube NAY</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right Column: Tabs (Transcript, AI Summary, Speakers, Cloud info) (5 cols) */}
          <div className="lg:col-span-5 flex flex-col bg-slate-900 h-full max-h-[600px] lg:max-h-none">
            {/* Tabs Header */}
            <div className="bg-slate-950 border-b border-slate-800 flex items-center overflow-x-auto text-xs font-semibold px-2">
              <button
                onClick={() => setActiveTab('transcript')}
                className={`py-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                  activeTab === 'transcript'
                    ? 'border-amber-500 text-amber-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Transcripción</span>
              </button>

              <button
                onClick={() => setActiveTab('summary')}
                className={`py-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                  activeTab === 'summary'
                    ? 'border-purple-500 text-purple-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Resumen IA</span>
              </button>

              <button
                onClick={() => setActiveTab('speakers')}
                className={`py-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                  activeTab === 'speakers'
                    ? 'border-blue-500 text-blue-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>Oradores</span>
              </button>
            </div>

            {/* Tab 1: Interactive Transcript Reader */}
            {activeTab === 'transcript' && (
              <div className="flex-1 flex flex-col overflow-hidden p-3 space-y-3">
                {/* Search in this transcript */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      placeholder="Filtrar palabra en esta sesión..."
                      value={transcriptSearch}
                      onChange={(e) => setTranscriptSearch(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    onClick={downloadTranscriptTxt}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1 transition"
                    title="Descargar transcripción completa en formato .txt"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-400" />
                    <span>TXT</span>
                  </button>
                </div>

                {/* Transcript Lines Scroll View */}
                <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                  {filteredTranscript.map((segment, idx) => {
                    const isCurrent =
                      currentTime >= segment.startTime &&
                      currentTime <= segment.endTime;
                    const deputy = deputies.find((d) => d.id === segment.speakerId);

                    return (
                      <div
                        key={segment.id}
                        onClick={() => seekTo(segment.startTime)}
                        className={`p-3 rounded-xl text-xs cursor-pointer transition duration-150 space-y-1.5 border ${
                          isCurrent
                            ? 'bg-amber-950/40 border-amber-500/80 text-amber-100 shadow-md ring-1 ring-amber-500/30'
                            : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/60 text-slate-300'
                        }`}
                      >
                        {/* Line Header */}
                        <div className="flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-2">
                            {deputy ? (
                              <img
                                src={deputy.photoUrl}
                                alt={deputy.name}
                                className="w-5 h-5 rounded-full object-cover border border-slate-700"
                              />
                            ) : (
                              <Users className="w-3.5 h-3.5 text-amber-400" />
                            )}
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                if (deputy) onSelectDeputy(deputy.id);
                              }}
                              className={`font-semibold ${deputy ? 'text-amber-300 hover:underline' : 'text-slate-200'}`}
                            >
                              {segment.speakerName}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-amber-400 font-bold bg-slate-900 px-1.5 py-0.2 rounded border border-slate-800">
                              {formatTime(segment.startTime)}
                            </span>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                copyQuote(segment, idx);
                              }}
                              className="text-slate-500 hover:text-slate-200 p-0.5"
                              title="Copiar intervención"
                            >
                              {copiedIndex === idx ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Speech Text */}
                        <p className="leading-relaxed text-slate-200">
                          {segment.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 2: AI Summary */}
            {activeTab === 'summary' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Resumen Ejecutivo Parlamentario (Gemini AI)
                  </h3>

                  <button
                    onClick={handleGenerateAiSummary}
                    disabled={isLoadingSummary}
                    className="bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-xs font-semibold px-2.5 py-1 rounded-lg border border-purple-700 transition"
                  >
                    {isLoadingSummary ? 'Generando...' : 'Re-generar Resumen'}
                  </button>
                </div>

                {isLoadingSummary ? (
                  <div className="p-8 text-center text-xs text-purple-300 space-y-2">
                    <Sparkles className="w-6 h-6 animate-spin mx-auto text-purple-400" />
                    <p>Procesando transcripción con Gemini 3.6 Flash...</p>
                  </div>
                ) : (
                  <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {aiSummary || 'Haz clic en "Re-generar Resumen" para solicitar a la Inteligencia Artificial de Gemini un síntesis ejecutiva.'}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Speakers list */}
            {activeTab === 'speakers' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-300">
                  Diputados que Intervinieron en este Evento:
                </h3>

                <div className="space-y-2">
                  {deputies
                    .filter((d) => event.featuredDeputies.includes(d.id))
                    .map((deputy) => (
                      <div
                        key={deputy.id}
                        className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={deputy.photoUrl}
                            alt={deputy.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                          />
                          <div>
                            <div className="font-bold text-slate-100">{deputy.name}</div>
                            <div className="text-[10px] text-amber-400">{deputy.district}</div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            onClose();
                            onSelectDeputy(deputy.id);
                          }}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1 rounded-lg border border-slate-700 transition"
                        >
                          Ver Perfil
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
