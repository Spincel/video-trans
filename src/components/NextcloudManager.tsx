import React, { useState } from 'react';
import { Cloud, ExternalLink, HardDrive, CheckCircle, FileVideo, Plus, Folder, Download, FileCode, FileSpreadsheet } from 'lucide-react';
import { VideoEvent, Deputy } from '../types';

interface NextcloudManagerProps {
  events?: VideoEvent[];
  deputies?: Deputy[];
  onAddCustomVideo: (video: Partial<VideoEvent>) => void;
}

export const NextcloudManager: React.FC<NextcloudManagerProps> = ({
  events = [],
  deputies = [],
  onAddCustomVideo
}) => {
  const [filePath, setFilePath] = useState('/respaldo-mp4/2026/05/Nueva_Sesion.mp4');
  const [videoTitle, setVideoTitle] = useState('');
  const [category, setCategory] = useState<'sesion' | 'comision' | 'evento_patio'>('sesion');
  const [videoUrl, setVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4');
  const [isSuccess, setIsSuccess] = useState(false);

  // Download Catalog JSON
  const handleDownloadJsonCatalog = () => {
    const catalogData = {
      legislatura: 'XXXIV Legislatura del Congreso del Estado de Nayarit',
      fechaExportacion: new Date().toISOString(),
      rutaNubeOficial: 'https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287',
      directorioNube: '/respaldo-mp4',
      totalEventos: events.length,
      totalDiputados: deputies.length,
      deputados: deputies,
      eventosVideoteca: events
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(catalogData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `catalogo_nube_respaldo_mp4_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Download Catalog CSV
  const handleDownloadCsvCatalog = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'ID_Evento,Titulo,Tipo_Evento,Comision,Fecha,Hora,Duracion,Ruta_Nextcloud,URL_Video,Cantidad_Transcripciones\n';

    events.forEach((ev) => {
      const titleEscaped = `"${ev.title.replace(/"/g, '""')}"`;
      const commEscaped = `"${(ev.commission || 'N/A').replace(/"/g, '""')}"`;
      const row = [
        ev.id,
        titleEscaped,
        ev.eventType,
        commEscaped,
        ev.date,
        ev.time,
        ev.duration,
        `"${ev.nextcloudPath}"`,
        `"${ev.videoUrl}"`,
        ev.transcript.length
      ].join(',');
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodedUri);
    downloadAnchor.setAttribute('download', `catalogo_videos_respaldo_mp4_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) return;

    onAddCustomVideo({
      title: videoTitle,
      eventType: category,
      date: new Date().toISOString().split('T')[0],
      time: '12:00 PM',
      duration: '1h 15m',
      durationSeconds: 4500,
      location: 'Congreso del Estado de Nayarit',
      description: `Video importado desde el servidor de almacenamiento Nube Nayarit (${filePath}).`,
      videoUrl: videoUrl,
      nextcloudPath: filePath,
      thumbnailUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=600',
      transcript: [],
      featuredDeputies: []
    });

    setIsSuccess(true);
    setVideoTitle('');
    setTimeout(() => setIsSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Servidor Nube - Congreso del Estado de Nayarit
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Conectado
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Ubicación remota de los archivos MP4 respaldados de las transmisiones.
              </p>
            </div>
          </div>

          <a
            href="https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition shadow-md self-start sm:self-auto"
          >
            <span>Abrir Nube Oficial (/respaldo-mp4)</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Directory Breadcrumb Box */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-2">
            <Folder className="w-4 h-4 text-amber-400" />
            <span className="text-amber-300 font-bold">https://nube.congresonayarit.gob.mx</span>
            <span className="text-slate-600">/</span>
            <span className="text-white font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              respaldo-mp4
            </span>
          </div>

          <span className="text-[11px] font-sans text-slate-400">
            ID de archivo Nube: <strong className="text-amber-400 font-mono">895287</strong>
          </span>
        </div>
      </div>

      {/* Download Catalog Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Download className="w-4 h-4 text-amber-400" />
              Descargar Catálogo Completo de la Ruta `/respaldo-mp4`:
            </h3>
            <p className="text-xs text-slate-400">
              Exporte el listado de archivos MP4, transcripciones y metadatos alojados en la nube de gobierno.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={handleDownloadJsonCatalog}
            className="bg-slate-950 hover:bg-slate-800 border border-amber-500/30 p-4 rounded-xl text-left transition flex items-center justify-between group"
          >
            <div className="space-y-1">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-amber-400" />
                Catálogo en JSON (Estructura Completa)
              </span>
              <span className="text-[11px] text-slate-400 block">
                Descarga de videos, oradores, oraciones y rutas de almacenamiento.
              </span>
            </div>
            <Download className="w-4 h-4 text-amber-400 group-hover:translate-y-0.5 transition flex-shrink-0" />
          </button>

          <button
            onClick={handleDownloadCsvCatalog}
            className="bg-slate-950 hover:bg-slate-800 border border-emerald-500/30 p-4 rounded-xl text-left transition flex items-center justify-between group"
          >
            <div className="space-y-1">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                Catálogo en CSV (Para Microsoft Excel)
              </span>
              <span className="text-[11px] text-slate-400 block">
                Matriz de rutas, duraciones, enlaces y cantidad de segmentos.
              </span>
            </div>
            <Download className="w-4 h-4 text-emerald-400 group-hover:translate-y-0.5 transition flex-shrink-0" />
          </button>
        </div>
      </div>

      {/* Importer Form */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Plus className="w-4 h-4 text-amber-400" />
            Vincular Archivo MP4 de la Nube al Sistema:
          </h3>
          <p className="text-xs text-slate-400">
            Registra una nueva grabación depositada en el directorio `/respaldo-mp4` para organizarla por categoría y activar la transcripción.
          </p>
        </div>

        <form onSubmit={handleImport} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Título de la Transmisión:
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Sesión Ordinaria - Debate de Presupuesto"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Categoría de Evento:
            </label>
            <select
              value={category}
              onChange={(e: any) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            >
              <option value="sesion">🏛️ Sesión Plenaria</option>
              <option value="comision">👥 Reunión de Comisión</option>
              <option value="evento_patio">🌳 Evento de Patio Central</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Ruta del Archivo en Nextcloud:
            </label>
            <input
              type="text"
              required
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Enlace URL Directo del Video MP4:
            </label>
            <input
              type="url"
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="md:col-span-2 pt-2 flex items-center justify-between">
            {isSuccess && (
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" />
                ¡Video vinculado exitosamente al catálogo!
              </span>
            )}

            <button
              type="submit"
              className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2 ml-auto shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar e Importar Transmisión</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
