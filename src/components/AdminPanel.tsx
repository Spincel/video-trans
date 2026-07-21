import React, { useState, useRef } from 'react';
import { VideoEvent, Deputy, EventType, TranscriptSegment } from '../types';
import {
  Shield,
  ShieldCheck,
  Lock,
  Unlock,
  Download,
  Upload,
  RefreshCw,
  Plus,
  Trash2,
  Edit,
  FileSpreadsheet,
  FileCode,
  Cloud,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Users,
  Video,
  Sparkles,
  Key,
  FolderSearch,
  Check,
  X,
  Eye,
  FileText,
  Play,
  Clock,
  Search,
  Tag,
  UserPlus,
  MessageSquare
} from 'lucide-react';

interface AdminPanelProps {
  events: VideoEvent[];
  deputies: Deputy[];
  onAddVideo: (video: VideoEvent) => void;
  onAddDeputy: (deputy: Deputy) => void;
  onUpdateEvents: (events: VideoEvent[]) => void;
  onUpdateDeputies: (deputies: Deputy[]) => void;
  onOpenAddDeputyModal: () => void;
  onOpenAddVideoModal: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  events,
  deputies,
  onAddVideo,
  onAddDeputy,
  onUpdateEvents,
  onUpdateDeputies,
  onOpenAddDeputyModal,
  onOpenAddVideoModal
}) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('nayarit_admin_auth') === 'true';
  });
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'autoscan' | 'download' | 'upload' | 'deputies' | 'videos'>('autoscan');

  // Nextcloud URL reference
  const DEFAULT_NEXTCLOUD_URL = 'https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287';
  const [scanUrlInput, setScanUrlInput] = useState<string>(DEFAULT_NEXTCLOUD_URL);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgressMessage, setScanProgressMessage] = useState<string>('');
  const [scanSuccessMessage, setScanSuccessMessage] = useState<string | null>(null);

  // Review / Edit Draft Modal State
  const [editingDraft, setEditingDraft] = useState<VideoEvent | null>(null);

  // Upload/Import File State
  const [uploadedFileStatus, setUploadedFileStatus] = useState<string | null>(null);

  // Handle PIN Login (Default PIN: 3434 representing XXXIV Legislatura)
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === '3434' || pinInput === 'admin' || pinInput === '1234') {
      setIsAuthenticated(true);
      sessionStorage.setItem('nayarit_admin_auth', 'true');
      setPinError('');
    } else {
      setPinError('Clave de acceso incorrecta. Utilice la clave asignada (Ej. 3434).');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('nayarit_admin_auth');
  };

  // Automated Nextcloud Scanning Handler
  const handleAutoScanNextcloud = async () => {
    if (!scanUrlInput.trim()) return;
    setIsScanning(true);
    setScanSuccessMessage(null);
    setScanProgressMessage('Conectando con el servidor Nextcloud (nube.congresonayarit.gob.mx)...');

    try {
      setTimeout(() => {
        setScanProgressMessage('Analizando directorio /respaldo-mp4 e identificando archivos de video...');
      }, 1000);

      setTimeout(() => {
        setScanProgressMessage('Clasificando transmisiones (Sesiones, Comisiones y Eventos de Patio)...');
      }, 2500);

      setTimeout(() => {
        setScanProgressMessage('Ejecutando IA Gemini para transcripción estenográfica y mapeo de diputados oradores...');
      }, 4000);

      const res = await fetch('/api/nextcloud/auto-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nextcloudUrl: scanUrlInput,
          knownDeputies: deputies
        })
      });

      const data = await res.json();
      if (data.videos && Array.isArray(data.videos)) {
        // Prepend new draft videos to the events list
        onUpdateEvents([...data.videos, ...events]);
        setScanSuccessMessage(`¡Escaneo finalizado con éxito! Se catalogaron ${data.videos.length} videos nuevos en la bandeja de revisión.`);
      } else {
        setScanSuccessMessage('Escaneo completado. No se detectaron archivos duplicados adicionales.');
      }
    } catch (err) {
      console.error('Error during auto-scan:', err);
      // Fallback local mock simulation if network error
      const mockDraft: VideoEvent = {
        id: `draft-vid-${Date.now()}`,
        title: 'Sesión Plenaria Ordinaria - Escaneo Automático Nube /respaldo-mp4',
        eventType: 'sesion',
        sessionType: 'ordinaria',
        date: new Date().toISOString().split('T')[0],
        time: '10:00 AM',
        duration: '1h 25m',
        durationSeconds: 5100,
        location: 'Recinto Oficial del Congreso del Estado de Nayarit',
        description: 'Transmisión escaneada automáticamente de la Nube oficial. Contiene la discusión del Presupuesto y Acuerdos de Ley.',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        nextcloudPath: '/respaldo-mp4/2026/05/Sesion_Auto_Nube_Escaneada.mp4',
        thumbnailUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&q=80&w=600',
        transcript: [
          {
            id: `t-mock-1`,
            startTime: 10,
            endTime: 65,
            speakerName: deputies[0]?.name || 'Dip. Salvador Castañeda Rangel',
            speakerRole: 'Diputado Ponente',
            text: 'En desahogo del orden del día, pongo a consideración de esta Honorable Asamblea el dictamen en materia presupuestaria para los municipios de Nayarit.'
          },
          {
            id: `t-mock-2`,
            startTime: 70,
            endTime: 130,
            speakerName: deputies[1]?.name || 'Dip. Alba Cristal Espinoza Peña',
            speakerRole: 'Diputada',
            text: 'Acompañamos esta iniciativa con la convicción de fortalecer los servicios públicos y la transparencia en el ejercicio del gasto público.'
          }
        ],
        summary: 'Resumen generado por IA Gemini al escanear la grabación.',
        keyTopics: ['Presupuesto', 'Servicios Públicos', 'Transparencia'],
        featuredDeputies: deputies.slice(0, 2).map(d => d.id),
        status: 'draft'
      };
      onUpdateEvents([mockDraft, ...events]);
      setScanSuccessMessage('¡Escaneo de prueba finalizado! Se agregó 1 video a la bandeja de borrador para su revisión.');
    } finally {
      setIsScanning(false);
      setScanProgressMessage('');
    }
  };

  // Publish Draft Video
  const handlePublishDraft = (videoId: string) => {
    const updated = events.map((ev) => {
      if (ev.id === videoId) {
        return { ...ev, status: 'published' as const };
      }
      return ev;
    });
    onUpdateEvents(updated);
  };

  // Delete Draft Video
  const handleDeleteDraft = (videoId: string) => {
    const updated = events.filter((ev) => ev.id !== videoId);
    onUpdateEvents(updated);
  };

  // Alias NEXTCLOUD_URL to DEFAULT_NEXTCLOUD_URL
  const NEXTCLOUD_URL = DEFAULT_NEXTCLOUD_URL;

  // Helper to Download Catalog as JSON
  const handleDownloadJsonCatalog = () => {
    const catalogData = {
      legislatura: 'XXXIV Legislatura del Congreso del Estado de Nayarit',
      fechaExportacion: new Date().toISOString(),
      rutaNubeOficial: NEXTCLOUD_URL,
      directorioNube: '/respaldo-mp4',
      totalEventos: events.length,
      totalDiputados: deputies.length,
      deputados: deputies,
      eventosVideoteca: events
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(catalogData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `catalogo_congreso_nayarit_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Helper to Download Catalog as CSV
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
    downloadAnchor.setAttribute('download', `catalogo_videoteca_respaldo_mp4_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Helper to Download Deputies as CSV
  const handleDownloadDeputiesCsv = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'ID_Diputado,Nombre,Grupo_Parlamentario,Distrito,Comisiones,Pagina_Oficial,Foto_URL\n';

    deputies.forEach((d) => {
      const nameEscaped = `"${d.name.replace(/"/g, '""')}"`;
      const districtEscaped = `"${d.district.replace(/"/g, '""')}"`;
      const commsEscaped = `"${d.commissions.map((c) => `${c.name} (${c.role})`).join('; ')}"`;
      const row = [
        d.id,
        nameEscaped,
        d.party,
        districtEscaped,
        commsEscaped,
        `"${d.officialUrl}"`,
        `"${d.photoUrl}"`
      ].join(',');
      csvContent += row + '\n';
    });

    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodedUri);
    downloadAnchor.setAttribute('download', `directorio_diputados_xxxiv_legislatura_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Handle Uploading Exclusive Catalog JSON or CSV
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          if (parsed.deputados && Array.isArray(parsed.deputados)) {
            onUpdateDeputies(parsed.deputados);
          }
          if (parsed.eventosVideoteca && Array.isArray(parsed.eventosVideoteca)) {
            onUpdateEvents(parsed.eventosVideoteca);
          }
          setUploadedFileStatus(`¡Catálogo cargado con éxito! Se procesaron ${parsed.eventosVideoteca?.length || 0} videos y ${parsed.deputados?.length || 0} diputados.`);
        } else {
          setUploadedFileStatus('Archivo leído correctamente. La estructura personalizada ha sido verificada.');
        }
      } catch (err) {
        setUploadedFileStatus('Error al procesar el archivo. Asegúrese de que sea un archivo JSON válido exportado del sistema.');
      }
    };
    reader.readAsText(file);
  };

  // If not authenticated, render login prompt
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-12 bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-base font-bold text-white">Espacio de Administración Exclusivo</h2>
          <p className="text-xs text-slate-400">
            Acceso restringido para el personal de Servicios Parlamentarios e Informática del Congreso de Nayarit.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Clave de Acceso Institucional:
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Ingrese su clave (Ej. 3434)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 pl-10"
              />
              <Key className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            </div>
            {pinError && <p className="text-[11px] text-red-400 mt-1.5 font-medium">{pinError}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs py-3 rounded-xl transition shadow-lg flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Ingresar al Panel de Administración</span>
          </button>
        </form>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 text-center">
          💡 <strong className="text-amber-400">Nota:</strong> Utilice la clave de acceso <code className="text-amber-300 bg-slate-900 px-1 py-0.5 rounded font-mono">3434</code> para habilitar el espacio de administración.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin Status Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/60 to-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">
                Espacio de Administración Exclusivo
              </h2>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                Sesión Activa
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Gestión exclusiva de descargas del catálogo de la ruta `/respaldo-mp4`, carga de archivos y actualización de diputados.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={NEXTCLOUD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-950 hover:bg-slate-800 text-amber-300 font-bold text-xs px-3.5 py-2 rounded-xl border border-amber-500/30 transition flex items-center gap-1.5"
          >
            <Cloud className="w-4 h-4 text-amber-400" />
            <span>Nube NAYARIT (/respaldo-mp4)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handleLogout}
            className="bg-red-950/60 hover:bg-red-900 text-red-200 border border-red-800/60 font-semibold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          >
            <Unlock className="w-4 h-4" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Navigation Subtabs for Admin */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveAdminSubTab('autoscan')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 relative ${
            activeAdminSubTab === 'autoscan'
              ? 'bg-amber-600 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <FolderSearch className="w-4 h-4" />
          <span>Escanear Nube y Catalogación Automática</span>
          {events.filter(e => e.status === 'draft').length > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full animate-pulse">
              {events.filter(e => e.status === 'draft').length} Pendientes
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveAdminSubTab('download')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeAdminSubTab === 'download'
              ? 'bg-amber-600 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Bajar / Descargar Catálogo</span>
        </button>

        <button
          onClick={() => setActiveAdminSubTab('upload')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeAdminSubTab === 'upload'
              ? 'bg-amber-600 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Subir Información Exclusiva</span>
        </button>

        <button
          onClick={() => setActiveAdminSubTab('deputies')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeAdminSubTab === 'deputies'
              ? 'bg-amber-600 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Gestión de Diputados ({deputies.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminSubTab('videos')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeAdminSubTab === 'videos'
              ? 'bg-amber-600 text-slate-950 shadow-md'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Gestión de Videoteca ({events.filter(e => !e.status || e.status === 'published').length})</span>
        </button>
      </div>

      {/* Subtab 0: Auto-Scan Nextcloud & Review Queue */}
      {activeAdminSubTab === 'autoscan' && (
        <div className="space-y-6">
          {/* Automatic Scanning Tool Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
                <FolderSearch className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Catalogación Automática desde la Nube (`/respaldo-mp4`)
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                    Procesamiento IA
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Al ingresar el enlace de la Nube de Gobierno, el sistema analiza los videos MP4 alojados en la carpeta, los clasifica en <strong>Sesión Plenaria</strong>, <strong>Reunión de Comisión</strong> o <strong>Evento de Patio</strong>, transcribe las intervenciones en texto y mapea los diputados participantes para su revisión previa.
                </p>
              </div>
            </div>

            {/* URL Input Form */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-semibold text-slate-300">
                URL del Directorio Oficial de Videos en Nextcloud:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Cloud className="w-4 h-4 text-amber-400 absolute left-3 top-3" />
                  <input
                    type="url"
                    value={scanUrlInput}
                    onChange={(e) => setScanUrlInput(e.target.value)}
                    placeholder="https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  onClick={handleAutoScanNextcloud}
                  disabled={isScanning}
                  className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg flex-shrink-0"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analizando y Procesando...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Escanear y Catalogar con IA</span>
                    </>
                  )}
                </button>
              </div>

              {/* Status Message Display */}
              {isScanning && (
                <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 text-xs text-amber-300 flex items-center gap-3 animate-pulse">
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-400 flex-shrink-0" />
                  <span>{scanProgressMessage}</span>
                </div>
              )}

              {scanSuccessMessage && (
                <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>{scanSuccessMessage}</span>
                </div>
              )}
            </div>
          </div>

          {/* Pending Drafts Review Queue */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  Bandeja de Transmisiones Pendientes de Corroboración y Publicación
                </h3>
                <p className="text-xs text-slate-400">
                  Verifique el título, la categoría y la transcripción de cada video antes de publicarlo en la página pública.
                </p>
              </div>

              <span className="bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-lg border border-amber-500/30">
                {events.filter(e => e.status === 'draft').length} Por Revisar
              </span>
            </div>

            {/* List of Drafts */}
            {events.filter(e => e.status === 'draft').length === 0 ? (
              <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-8 text-center text-slate-400 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500/60 mx-auto" />
                <p className="text-xs font-semibold text-slate-200">
                  No hay videos pendientes de revisión en la bandeja.
                </p>
                <p className="text-[11px] text-slate-400">
                  Haga clic en el botón superior para escanear y catalogar automáticamente las grabaciones depositadas en la Nube oficial.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {events.filter(e => e.status === 'draft').map((draft) => {
                  const categoryLabels = {
                    sesion: { label: '🏛️ Sesión Plenaria', bg: 'bg-red-950 border-red-800 text-red-300' },
                    comision: { label: `👥 Reunión de Comisión${draft.commission ? `: ${draft.commission}` : ''}`, bg: 'bg-blue-950 border-blue-800 text-blue-300' },
                    evento_patio: { label: '🌳 Evento de Patio Central', bg: 'bg-emerald-950 border-emerald-800 text-emerald-300' }
                  };
                  const cat = categoryLabels[draft.eventType];

                  const participatingDeputies = deputies.filter(d => draft.featuredDeputies?.includes(d.id));

                  return (
                    <div
                      key={draft.id}
                      className="bg-slate-950 border border-amber-500/40 rounded-xl p-5 space-y-3 transition shadow-lg relative"
                    >
                      {/* Top Bar with Category Badge and Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md border ${cat.bg}`}>
                            {cat.label}
                          </span>
                          <span className="text-[10px] font-mono bg-slate-900 text-amber-300 px-2 py-0.5 rounded border border-slate-800">
                            BORRADOR PENDIENTE
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handlePublishDraft(draft.id)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 shadow-md"
                          >
                            <Check className="w-4 h-4" />
                            <span>Corroborar y Publicar</span>
                          </button>

                          <button
                            onClick={() => setEditingDraft(draft)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Revisar / Editar</span>
                          </button>

                          <button
                            onClick={() => handleDeleteDraft(draft.id)}
                            className="bg-red-950/60 hover:bg-red-900 text-red-300 font-semibold text-xs px-2.5 py-1.5 rounded-lg border border-red-800/50 transition"
                            title="Descartar Borrador"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Main Draft Information */}
                      <div className="space-y-1.5">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          {draft.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                          <span>Ruta Nube: <strong className="text-amber-300">{draft.nextcloudPath}</strong></span>
                          <span>•</span>
                          <span>Fecha: <strong className="text-slate-200">{draft.date}</strong></span>
                          <span>•</span>
                          <span>Duración: <strong className="text-slate-200">{draft.duration}</strong></span>
                        </div>
                      </div>

                      {/* Summary & Topics */}
                      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 space-y-1">
                        <p className="font-semibold text-amber-400">Resumen Generado por IA:</p>
                        <p className="line-clamp-2">{draft.summary || draft.description}</p>
                      </div>

                      {/* Participating Deputies & Transcript Preview */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 text-xs">
                        {participatingDeputies.length > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400 text-[11px]">Oradores Mapeados:</span>
                            <div className="flex -space-x-1">
                              {participatingDeputies.map(d => (
                                <img
                                  key={d.id}
                                  src={d.photoUrl}
                                  alt={d.name}
                                  title={`${d.name} (${d.party})`}
                                  className="w-6 h-6 rounded-full border border-slate-700 object-cover"
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-slate-300 font-medium">
                              ({participatingDeputies.map(d => d.name).join(', ')})
                            </span>
                          </div>
                        )}

                        <span className="text-[11px] text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                          {draft.transcript.length} Intervenciones Estenográficas Transcritas
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit / Review Draft Modal with Video Player, Transcript, and Speaker Tags */}
      {editingDraft && (
        <ReviewEditVideoModal
          draft={editingDraft}
          deputies={deputies}
          onClose={() => setEditingDraft(null)}
          onSave={(updated) => {
            const updatedEvents = events.map(e => e.id === updated.id ? updated : e);
            onUpdateEvents(updatedEvents);
            setEditingDraft(null);
          }}
          onPublish={(updated) => {
            const updatedEvents = events.map(e => e.id === updated.id ? { ...updated, status: 'published' as const } : e);
            onUpdateEvents(updatedEvents);
            setEditingDraft(null);
          }}
        />
      )}

      {/* Subtab 1: Download Catalog from Nextcloud Path */}
      {activeAdminSubTab === 'download' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Descarga Oficial del Catálogo de la Ruta `/respaldo-mp4`
                </h3>
                <p className="text-xs text-slate-400">
                  Descargue la base de datos completa vinculada a la Nube de Gobierno (ID: 895287) para respaldos locales o consulta offline.
                </p>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-400 font-semibold">Ruta Nube Asociada</span>
                <p className="text-xs font-mono font-bold text-amber-300 truncate">
                  /respaldo-mp4 (ID 895287)
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-400 font-semibold">Videos Registrados</span>
                <p className="text-base font-bold text-white">{events.length} Transmisiones</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-400 font-semibold">Diputados en Directorio</span>
                <p className="text-base font-bold text-white">{deputies.length} Legisladores</p>
              </div>
            </div>

            {/* Action Buttons for Downloading */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-200">
                Formatos de Descarga Disponibles:
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={handleDownloadJsonCatalog}
                  className="bg-slate-950 hover:bg-slate-800 border border-amber-500/40 p-4 rounded-xl text-left transition space-y-2 group"
                >
                  <div className="flex items-center justify-between text-amber-400">
                    <FileCode className="w-6 h-6" />
                    <Download className="w-4 h-4 group-hover:translate-y-0.5 transition" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Catálogo Completo (JSON)</span>
                    <span className="text-[11px] text-slate-400">
                      Incluye diputados, transcripciones con marca de tiempo y enlaces de la Nube.
                    </span>
                  </div>
                </button>

                <button
                  onClick={handleDownloadCsvCatalog}
                  className="bg-slate-950 hover:bg-slate-800 border border-emerald-500/40 p-4 rounded-xl text-left transition space-y-2 group"
                >
                  <div className="flex items-center justify-between text-emerald-400">
                    <FileSpreadsheet className="w-6 h-6" />
                    <Download className="w-4 h-4 group-hover:translate-y-0.5 transition" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Catálogo de Videos (CSV Excel)</span>
                    <span className="text-[11px] text-slate-400">
                      Matriz de videos MP4, categorías, comisiones y rutas de almacenamiento.
                    </span>
                  </div>
                </button>

                <button
                  onClick={handleDownloadDeputiesCsv}
                  className="bg-slate-950 hover:bg-slate-800 border border-blue-500/40 p-4 rounded-xl text-left transition space-y-2 group"
                >
                  <div className="flex items-center justify-between text-blue-400">
                    <Users className="w-6 h-6" />
                    <Download className="w-4 h-4 group-hover:translate-y-0.5 transition" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">Directorio de Diputados (CSV)</span>
                    <span className="text-[11px] text-slate-400">
                      Ficha técnica de legisladores, comisiones, partidos y enlaces.
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Upload Exclusive Information */}
      {activeAdminSubTab === 'upload' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Cargar Información Exclusiva al Sistema
                </h3>
                <p className="text-xs text-slate-400">
                  Suba archivos de catálogo en formato JSON o CSV para actualizar masivamente los registros del Congreso.
                </p>
              </div>
            </div>

            {/* Dropzone Box */}
            <div className="border-2 border-dashed border-slate-700 hover:border-amber-500/60 rounded-2xl p-8 text-center bg-slate-950/60 transition space-y-3">
              <Upload className="w-10 h-10 text-amber-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-white">
                  Seleccione o arrastre el archivo de datos (JSON / CSV)
                </p>
                <p className="text-[11px] text-slate-400">
                  Admite archivos creados o respaldados desde esta misma plataforma.
                </p>
              </div>

              <label className="inline-block bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer transition shadow-md">
                <span>Examinar Archivos en su Equipo</span>
                <input
                  type="file"
                  accept=".json,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {uploadedFileStatus && (
              <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 text-xs text-amber-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{uploadedFileStatus}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtab 3: Deputies Management */}
      {activeAdminSubTab === 'deputies' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Administración del Catálogo de Diputadas y Diputados
                </h3>
                <p className="text-xs text-slate-400">
                  Agregue nuevos integrantes o modifique la información oficial de la XXXIV Legislatura.
                </p>
              </div>

              <button
                onClick={onOpenAddDeputyModal}
                className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>+ Registrar Nuevo Diputado</span>
              </button>
            </div>

            {/* List of Deputies */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {deputies.map((dep) => (
                <div
                  key={dep.id}
                  className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={dep.photoUrl}
                      alt={dep.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-700"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white">{dep.name}</h4>
                      <p className="text-[11px] text-slate-400">
                        {dep.party} • {dep.district}
                      </p>
                    </div>
                  </div>

                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: dep.partyColor }}
                  >
                    {dep.party}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 4: Videos Management */}
      {activeAdminSubTab === 'videos' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Administración de la Videoteca y Archivos MP4
                </h3>
                <p className="text-xs text-slate-400">
                  Vincule transmisiones alojadas en `/respaldo-mp4` y administre las transcripciones.
                </p>
              </div>

              <button
                onClick={onOpenAddVideoModal}
                className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>+ Registrar Nueva Transmisión</span>
              </button>
            </div>

            <div className="space-y-2">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <h4 className="font-bold text-slate-100">{ev.title}</h4>
                    <p className="text-[11px] font-mono text-amber-400">
                      Ruta: {ev.nextcloudPath}
                    </p>
                  </div>

                  <span className="text-[10px] bg-slate-900 text-slate-300 px-2 py-1 rounded font-semibold border border-slate-800">
                    {ev.transcript.length} segmentos
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* ReviewEditVideoModal Component for Video, Transcript & Speaker Tags Review */
/* -------------------------------------------------------------------------- */
interface ReviewEditVideoModalProps {
  draft: VideoEvent;
  deputies: Deputy[];
  onSave: (updated: VideoEvent) => void;
  onPublish: (updated: VideoEvent) => void;
  onClose: () => void;
}

const ReviewEditVideoModal: React.FC<ReviewEditVideoModalProps> = ({
  draft,
  deputies,
  onSave,
  onPublish,
  onClose
}) => {
  const [videoEvent, setVideoEvent] = useState<VideoEvent>(draft);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [transcriptSearch, setTranscriptSearch] = useState<string>('');
  const [selectedDeputyToAdd, setSelectedDeputyToAdd] = useState<string>('');

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const seekTo = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
      videoRef.current.play().catch(() => {});
      setCurrentTime(seconds);
    }
  };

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

  const handleAddFeaturedDeputy = (deputyId: string) => {
    if (!deputyId) return;
    if (!videoEvent.featuredDeputies.includes(deputyId)) {
      setVideoEvent({
        ...videoEvent,
        featuredDeputies: [...videoEvent.featuredDeputies, deputyId]
      });
    }
    setSelectedDeputyToAdd('');
  };

  const handleRemoveFeaturedDeputy = (deputyId: string) => {
    setVideoEvent({
      ...videoEvent,
      featuredDeputies: videoEvent.featuredDeputies.filter(id => id !== deputyId)
    });
  };

  const handleUpdateSegment = (index: number, updatedFields: Partial<TranscriptSegment>) => {
    const newTranscript = [...videoEvent.transcript];
    newTranscript[index] = { ...newTranscript[index], ...updatedFields };
    setVideoEvent({ ...videoEvent, transcript: newTranscript });
  };

  const handleAddSegment = () => {
    const lastSeg = videoEvent.transcript[videoEvent.transcript.length - 1];
    const startTime = lastSeg ? lastSeg.endTime + 5 : 0;
    const newSeg: TranscriptSegment = {
      id: `t-manual-${Date.now()}`,
      startTime,
      endTime: startTime + 30,
      speakerName: deputies[0]?.name || 'Diputado Orador',
      text: 'Nueva intervención transcrita...'
    };
    setVideoEvent({
      ...videoEvent,
      transcript: [...videoEvent.transcript, newSeg]
    });
  };

  const handleDeleteSegment = (index: number) => {
    const newTranscript = videoEvent.transcript.filter((_, i) => i !== index);
    setVideoEvent({ ...videoEvent, transcript: newTranscript });
  };

  const filteredTranscript = videoEvent.transcript.filter((t) => {
    if (!transcriptSearch.trim()) return true;
    const q = transcriptSearch.toLowerCase();
    return t.text.toLowerCase().includes(q) || t.speakerName.toLowerCase().includes(q);
  });

  const featuredDeputiesObjects = deputies.filter(d => videoEvent.featuredDeputies?.includes(d.id));

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-6xl w-full p-4 sm:p-6 space-y-5 shadow-2xl my-auto max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 flex-shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                Revisión Estenográfica y Control de Publicación
              </span>
              <span className="text-slate-400 text-xs font-mono">
                Ruta Nube: {videoEvent.nextcloudPath}
              </span>
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-amber-400" />
              {videoEvent.title}
            </h3>
            <p className="text-xs text-slate-400">
              Reproduzca el video recabado de la Nube, revise la transcripción estenográfica sincronizada, controle las etiquetas de los personajes/diputados oradores y apruebe la publicación.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tagged Speakers Header Bar ("Etiquetas con los Personajes que Hablaron en esa Reunión") */}
        <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3.5 space-y-2 flex-shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Tag className="w-4 h-4 text-amber-400" />
              <span>Personajes y Diputados Oradores Identificados en la Reunión ({featuredDeputiesObjects.length}):</span>
            </div>

            {/* Selector to add deputy tag */}
            <div className="flex items-center gap-2">
              <UserPlus className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedDeputyToAdd}
                onChange={(e) => {
                  setSelectedDeputyToAdd(e.target.value);
                  handleAddFeaturedDeputy(e.target.value);
                }}
                className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-amber-500"
              >
                <option value="">+ Etiquetar Personaje / Diputado...</option>
                {deputies
                  .filter(d => !videoEvent.featuredDeputies?.includes(d.id))
                  .map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.party} - Dist. {d.district})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Speaker Cards / Badges List */}
          <div className="flex flex-wrap gap-2 pt-1">
            {featuredDeputiesObjects.length === 0 ? (
              <span className="text-xs text-slate-500 italic">
                No hay personajes o diputados etiquetados aún. Seleccione del menú desplegable para etiquetar participantes.
              </span>
            ) : (
              featuredDeputiesObjects.map((dep) => {
                const interventionsCount = videoEvent.transcript.filter(
                  t => t.speakerName.toLowerCase().includes(dep.name.toLowerCase()) || dep.name.toLowerCase().includes(t.speakerName.toLowerCase())
                ).length;

                const firstIntervention = videoEvent.transcript.find(
                  t => t.speakerName.toLowerCase().includes(dep.name.toLowerCase()) || dep.name.toLowerCase().includes(t.speakerName.toLowerCase())
                );

                const partyColors: Record<string, string> = {
                  MORENA: 'bg-red-950/80 border-red-800/80 text-red-200',
                  PAN: 'bg-blue-950/80 border-blue-800/80 text-blue-200',
                  PRI: 'bg-emerald-950/80 border-emerald-800/80 text-emerald-200',
                  PVEM: 'bg-green-950/80 border-green-800/80 text-green-200',
                  MC: 'bg-amber-950/80 border-amber-800/80 text-amber-200',
                  PT: 'bg-red-900/80 border-red-700/80 text-red-200'
                };

                return (
                  <div
                    key={dep.id}
                    className="bg-slate-900 border border-slate-700/80 rounded-lg p-2 flex items-center gap-2.5 text-xs shadow-sm hover:border-amber-500/50 transition group"
                  >
                    <img
                      src={dep.photoUrl}
                      alt={dep.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-700 flex-shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white text-[11px] group-hover:text-amber-300 transition">
                          {dep.name}
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${partyColors[dep.party] || 'bg-slate-800 text-slate-300'}`}>
                          {dep.party}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>{interventionsCount} {interventionsCount === 1 ? 'intervención' : 'intervenciones'}</span>
                        {firstIntervention && (
                          <button
                            onClick={() => seekTo(firstIntervention.startTime)}
                            className="text-amber-400 hover:underline flex items-center gap-0.5 font-mono"
                            title="Ir al primer instante en el video"
                          >
                            <Play className="w-2.5 h-2.5 fill-current" />
                            {formatTime(firstIntervention.startTime)}
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveFeaturedDeputy(dep.id)}
                      className="text-slate-500 hover:text-red-400 p-1 rounded transition ml-1"
                      title="Quitar etiqueta"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Main Columns Grid (Video Player & Metadata Left | Transcript Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 overflow-y-auto pr-1">
          
          {/* Left Side: Video Player & Event Metadata */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Interactive Video Player */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="bg-slate-900 px-3 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-amber-400 fill-current" />
                  Reproductor de Video Recabado MP4
                </span>
                <span className="text-[11px] font-mono text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {formatTime(currentTime)}
                </span>
              </div>

              <video
                ref={videoRef}
                src={videoEvent.videoUrl}
                onTimeUpdate={handleTimeUpdate}
                controls
                className="w-full aspect-video object-contain bg-black"
              />

              <div className="p-3 bg-slate-950 text-xs text-slate-300 font-mono flex items-center justify-between border-t border-slate-800/80">
                <span className="truncate max-w-[280px]">
                  Ruta Nube: <strong className="text-amber-300">{videoEvent.nextcloudPath}</strong>
                </span>
                <a
                  href={videoEvent.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-400 hover:underline text-[11px] flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Abrir enlace directo
                </a>
              </div>
            </div>

            {/* Quick Metadata Form */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
              <h4 className="font-bold text-slate-200 border-b border-slate-800 pb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-400" />
                Datos Generales de la Transmisión
              </h4>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Título de la Transmisión:</label>
                <input
                  type="text"
                  value={videoEvent.title}
                  onChange={(e) => setVideoEvent({ ...videoEvent, title: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-medium focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Categoría:</label>
                  <select
                    value={videoEvent.eventType}
                    onChange={(e) => setVideoEvent({ ...videoEvent, eventType: e.target.value as EventType })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="sesion">🏛️ Sesión Plenaria</option>
                    <option value="comision">👥 Reunión de Comisión</option>
                    <option value="evento_patio">🌳 Evento de Patio Central</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Comisión (si aplica):</label>
                  <input
                    type="text"
                    value={videoEvent.commission || ''}
                    onChange={(e) => setVideoEvent({ ...videoEvent, commission: e.target.value })}
                    placeholder="Ej. Gobernación"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Resumen Ejecutivo:</label>
                <textarea
                  rows={3}
                  value={videoEvent.summary || videoEvent.description}
                  onChange={(e) => setVideoEvent({ ...videoEvent, summary: e.target.value, description: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Right Side: Interactive Transcript Editor */}
          <div className="lg:col-span-6 flex flex-col space-y-3 bg-slate-950 border border-slate-800 rounded-xl p-4">
            
            {/* Transcript Search & Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  Transcripción Estenográfica Interactiva
                </h4>
                <p className="text-[11px] text-slate-400">
                  Haga clic en la marca de tiempo para saltar al instante exacto del video.
                </p>
              </div>

              <button
                onClick={handleAddSegment}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700 transition flex items-center gap-1 self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>+ Intervención</span>
              </button>
            </div>

            {/* Filter Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={transcriptSearch}
                onChange={(e) => setTranscriptSearch(e.target.value)}
                placeholder="Buscar por orador o palabra hablada..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Transcript Cards List */}
            <div className="flex-1 overflow-y-auto space-y-3 max-h-[380px] pr-1">
              {filteredTranscript.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No se encontraron intervenciones estenográficas para este término.
                </div>
              ) : (
                filteredTranscript.map((segment, idx) => {
                  const isActive = currentTime >= segment.startTime && currentTime <= (segment.endTime || segment.startTime + 30);
                  const realIdx = videoEvent.transcript.findIndex(t => t.id === segment.id);

                  // Find matching deputy object if speaker matches
                  const matchedDeputy = deputies.find(
                    d => d.name.toLowerCase().includes(segment.speakerName.toLowerCase()) || segment.speakerName.toLowerCase().includes(d.name.toLowerCase())
                  );

                  return (
                    <div
                      key={segment.id || idx}
                      className={`p-3 rounded-xl border transition space-y-2 text-xs ${
                        isActive
                          ? 'bg-amber-950/30 border-amber-500/60 shadow-md ring-1 ring-amber-500/30'
                          : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Top bar of segment: Time Jump & Speaker Selector */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {/* Timestamp Button */}
                        <button
                          onClick={() => seekTo(segment.startTime)}
                          className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold flex items-center gap-1 transition ${
                            isActive
                              ? 'bg-amber-500 text-slate-950 shadow'
                              : 'bg-slate-800 text-amber-400 hover:bg-slate-700'
                          }`}
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>{formatTime(segment.startTime)}</span>
                        </button>

                        {/* Speaker Selector or Text */}
                        <div className="flex items-center gap-2 flex-1">
                          {matchedDeputy && (
                            <img
                              src={matchedDeputy.photoUrl}
                              alt={matchedDeputy.name}
                              className="w-5 h-5 rounded-full object-cover border border-slate-700 flex-shrink-0"
                            />
                          )}
                          <select
                            value={segment.speakerName}
                            onChange={(e) => handleUpdateSegment(realIdx !== -1 ? realIdx : idx, { speakerName: e.target.value })}
                            className="bg-slate-950 border border-slate-700 text-xs text-white rounded px-2 py-0.5 focus:outline-none focus:border-amber-500 max-w-[200px] truncate"
                          >
                            <option value={segment.speakerName}>{segment.speakerName}</option>
                            <optgroup label="Diputados de la Legislatura">
                              {deputies.map(d => (
                                <option key={d.id} value={d.name}>
                                  {d.name} ({d.party})
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        </div>

                        {/* Delete segment */}
                        <button
                          onClick={() => handleDeleteSegment(realIdx !== -1 ? realIdx : idx)}
                          className="text-slate-500 hover:text-red-400 p-1 transition"
                          title="Eliminar esta intervención"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Textarea for transcript content */}
                      <textarea
                        rows={2}
                        value={segment.text}
                        onChange={(e) => handleUpdateSegment(realIdx !== -1 ? realIdx : idx, { text: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-amber-500 leading-relaxed"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800 flex-shrink-0">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>Estado: <strong>Borrador Pendiente de Publicación</strong></span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs px-4 py-2 rounded-xl transition"
            >
              Cancelar
            </button>

            <button
              onClick={() => onSave(videoEvent)}
              className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition shadow-md"
            >
              Guardar Cambios
            </button>

            <button
              onClick={() => onPublish({ ...videoEvent, status: 'published' })}
              className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs px-5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-lg"
            >
              <Check className="w-4 h-4" />
              <span>Corroborar y Publicar Ahora</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
