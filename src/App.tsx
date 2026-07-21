import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { NavigationTabs } from './components/NavigationTabs';
import { EventGrid } from './components/EventGrid';
import { TranscriptSearch } from './components/TranscriptSearch';
import { DeputiesCatalog } from './components/DeputiesCatalog';
import { DeputyProfileModal } from './components/DeputyProfileModal';
import { VideoDetailModal } from './components/VideoDetailModal';
import { AiAssistant } from './components/AiAssistant';
import { NextcloudManager } from './components/NextcloudManager';
import { AdminPanel } from './components/AdminPanel';
import { AddDeputyModal } from './components/AddDeputyModal';
import { AddVideoModal } from './components/AddVideoModal';

import { INITIAL_DEPUTIES, INITIAL_VIDEOS } from './data/mockData';
import { VideoEvent, Deputy } from './types';

export default function App() {
  // Application Data State
  const [events, setEvents] = useState<VideoEvent[]>(() => {
    const saved = localStorage.getItem('nayarit_events');
    return saved ? JSON.parse(saved) : INITIAL_VIDEOS;
  });

  const [deputies, setDeputies] = useState<Deputy[]>(() => {
    const saved = localStorage.getItem('nayarit_deputies');
    return saved ? JSON.parse(saved) : INITIAL_DEPUTIES;
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('events');
  const [quickSearchQuery, setQuickSearchQuery] = useState<string>('');

  // Selected Modal State
  const [selectedVideoEvent, setSelectedVideoEvent] = useState<VideoEvent | null>(null);
  const [videoStartTimestamp, setVideoStartTimestamp] = useState<number>(0);
  const [selectedDeputy, setSelectedDeputy] = useState<Deputy | null>(null);

  // Modal Open States
  const [isAddDeputyOpen, setIsAddDeputyOpen] = useState<boolean>(false);
  const [isAddVideoOpen, setIsAddVideoOpen] = useState<boolean>(false);

  // Sync state to local storage for persistence
  useEffect(() => {
    localStorage.setItem('nayarit_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('nayarit_deputies', JSON.stringify(deputies));
  }, [deputies]);

  // Handler to open video with exact timestamp jump
  const handleOpenVideoWithTimestamp = (event: VideoEvent, timestamp: number = 0) => {
    setSelectedVideoEvent(event);
    setVideoStartTimestamp(timestamp);
  };

  // Handler to select deputy profile
  const handleSelectDeputy = (deputyId: string) => {
    const deputy = deputies.find((d) => d.id === deputyId);
    if (deputy) {
      setSelectedDeputy(deputy);
    }
  };

  // Handler to add custom video from Nextcloud or form
  const handleAddVideo = (newEvent: VideoEvent) => {
    setEvents((prev) => [newEvent, ...prev]);
  };

  // Handler to add custom deputy
  const handleAddDeputy = (newDeputy: Deputy) => {
    setDeputies((prev) => [newDeputy, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Header Bar */}
      <Header
        totalEvents={events.length}
        totalDeputies={deputies.length}
        onOpenNextcloud={() => setActiveTab('nextcloud')}
        quickSearchQuery={quickSearchQuery}
        setQuickSearchQuery={setQuickSearchQuery}
        onSelectTab={setActiveTab}
        onAddVideoClick={() => setIsAddVideoOpen(true)}
      />

      {/* Primary Navigation Tabs */}
      <NavigationTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {/* Tab 1: Transmisiones y Eventos (Organizado por Sesiones, Comisiones y Eventos de Patio) */}
        {activeTab === 'events' && (
          <EventGrid
            events={events}
            deputies={deputies}
            onSelectEvent={(ev) => handleOpenVideoWithTimestamp(ev, 0)}
            onSelectDeputy={handleSelectDeputy}
            onOpenAiSummary={(ev) => handleOpenVideoWithTimestamp(ev, 0)}
          />
        )}

        {/* Tab 2: Búsqueda en Transcripciones por Palabras Clave */}
        {activeTab === 'transcripts' && (
          <TranscriptSearch
            events={events}
            deputies={deputies}
            onSelectEventWithTimestamp={handleOpenVideoWithTimestamp}
            onSelectDeputy={handleSelectDeputy}
            initialQuery={quickSearchQuery}
          />
        )}

        {/* Tab 3: Catálogo Oficial de Diputados */}
        {activeTab === 'deputies' && (
          <DeputiesCatalog
            deputies={deputies}
            events={events}
            onSelectDeputyDetail={setSelectedDeputy}
            onOpenAddDeputyModal={() => setIsAddDeputyOpen(true)}
            onSelectEventWithTimestamp={handleOpenVideoWithTimestamp}
          />
        )}

        {/* Tab 4: Asistente Gemini IA */}
        {activeTab === 'ai' && (
          <AiAssistant
            events={events}
            deputies={deputies}
            onSelectEventWithTimestamp={handleOpenVideoWithTimestamp}
          />
        )}

        {/* Tab 5: Servidor Respaldo Nube */}
        {activeTab === 'nextcloud' && (
          <NextcloudManager
            events={events}
            deputies={deputies}
            onAddCustomVideo={(v) => {
              if (v.title) handleAddVideo(v as VideoEvent);
            }}
          />
        )}

        {/* Tab 6: Espacio de Administración Exclusivo */}
        {activeTab === 'admin' && (
          <AdminPanel
            events={events}
            deputies={deputies}
            onAddVideo={handleAddVideo}
            onAddDeputy={handleAddDeputy}
            onUpdateEvents={setEvents}
            onUpdateDeputies={setDeputies}
            onOpenAddDeputyModal={() => setIsAddDeputyOpen(true)}
            onOpenAddVideoModal={() => setIsAddVideoOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-semibold text-slate-300">
              Congreso del Estado de Nayarit — XXXIV Legislatura
            </p>
            <p className="text-[11px] text-slate-500">
              Sistema de Transmisiones, Transcripciones y Directorio de Diputadas y Diputados.
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <a
              href="https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition"
            >
              Respaldo MP4 (/respaldo-mp4)
            </a>
            <span>•</span>
            <a
              href="https://congresonayarit.gob.mx"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-400 transition"
            >
              Sitio Oficial del Congreso
            </a>
          </div>
        </div>
      </footer>

      {/* Video Detail Modal with Interactive Player & Synced Transcripts */}
      {selectedVideoEvent && (
        <VideoDetailModal
          event={selectedVideoEvent}
          deputies={deputies}
          initialTimestamp={videoStartTimestamp}
          onClose={() => setSelectedVideoEvent(null)}
          onSelectDeputy={handleSelectDeputy}
        />
      )}

      {/* Deputy Profile Detail Modal */}
      {selectedDeputy && (
        <DeputyProfileModal
          deputy={selectedDeputy}
          events={events}
          onClose={() => setSelectedDeputy(null)}
          onSelectEventWithTimestamp={handleOpenVideoWithTimestamp}
        />
      )}

      {/* Add Deputy Modal Form */}
      {isAddDeputyOpen && (
        <AddDeputyModal
          onClose={() => setIsAddDeputyOpen(false)}
          onAddDeputy={handleAddDeputy}
        />
      )}

      {/* Add Video Modal Form */}
      {isAddVideoOpen && (
        <AddVideoModal
          deputies={deputies}
          onClose={() => setIsAddVideoOpen(false)}
          onAddVideo={handleAddVideo}
        />
      )}
    </div>
  );
}
