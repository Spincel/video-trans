import React, { useState } from 'react';
import { VideoEvent, EventType, Deputy, TranscriptSegment } from '../types';
import { X, Video, Plus, Sparkles } from 'lucide-react';

interface AddVideoModalProps {
  deputies: Deputy[];
  onClose: () => void;
  onAddVideo: (video: VideoEvent) => void;
}

export const AddVideoModal: React.FC<AddVideoModalProps> = ({ deputies, onClose, onAddVideo }) => {
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState<EventType>('sesion');
  const [commission, setCommission] = useState('Gobernación y Puntos Constitucionales');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('11:00 AM');
  const [duration, setDuration] = useState('1h 20m');
  const [location, setLocation] = useState('Recinto Oficial del Poder Legislativo');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [nextcloudPath, setNextcloudPath] = useState('/respaldo-mp4/2026/05/Sesion_Ejemplo.mp4');
  const [thumbnailUrl, setThumbnailUrl] = useState('https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=600');

  // Sample transcript
  const [rawSpeechText, setRawSpeechText] = useState(
    '00:00:15 - Dip. Alba Cristal Espinoza Peña: Damos inicio a la sesión aprobando el orden del día y el presupuesto hídrico.\n00:02:30 - Dip. Luis Fernando Pardo González: Aprobamos el acuerdo para el estado de Nayarit.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Convert raw text lines to transcript segments
    const lines = rawSpeechText.split('\n').filter(Boolean);
    const transcript: TranscriptSegment[] = lines.map((line, idx) => {
      return {
        id: `t-new-${idx}`,
        startTime: idx * 60,
        endTime: (idx + 1) * 60,
        speakerName: line.includes(':') ? line.split(':')[0] : 'Orador',
        text: line.includes(':') ? line.split(':')[1] : line
      };
    });

    const newEvent: VideoEvent = {
      id: `vid-${Date.now()}`,
      title,
      eventType,
      commission: eventType === 'comision' ? commission : undefined,
      date,
      time,
      duration,
      durationSeconds: 4800,
      location,
      description,
      videoUrl,
      nextcloudPath,
      thumbnailUrl,
      transcript,
      featuredDeputies: deputies.slice(0, 2).map((d) => d.id)
    };

    onAddVideo(newEvent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto">
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Video className="w-4 h-4 text-amber-400" />
            Registrar Nueva Transmisión en Videoteca
          </h2>

          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Título de la Sesión o Evento:</label>
            <input
              type="text"
              required
              placeholder="Ej. Sesión Ordinaria - Dictamen de Ley de Ingresos"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tipo de Evento:</label>
              <select
                value={eventType}
                onChange={(e: any) => setEventType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="sesion">🏛️ Sesión Plenaria</option>
                <option value="comision">👥 Reunión de Comisión</option>
                <option value="evento_patio">🌳 Evento de Patio Central</option>
              </select>
            </div>

            {eventType === 'comision' && (
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Comisión Legislativa:</label>
                <input
                  type="text"
                  value={commission}
                  onChange={(e) => setCommission(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Fecha (AAAA-MM-DD):</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Hora:</label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Duración:</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Ruta en Nube (/respaldo-mp4):</label>
            <input
              type="text"
              required
              value={nextcloudPath}
              onChange={(e) => setNextcloudPath(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-amber-300 font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">URL Directa del Video MP4:</label>
            <input
              type="url"
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Líneas de Transcripción (Texto):</label>
            <textarea
              rows={4}
              value={rawSpeechText}
              onChange={(e) => setRawSpeechText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono leading-relaxed"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl shadow-md"
            >
              Registrar Transmisión
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
