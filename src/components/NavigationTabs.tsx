import React from 'react';
import { Video, FileText, Users, Sparkles, Cloud, ShieldCheck } from 'lucide-react';

interface NavigationTabsProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  unreadMatchesCount?: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onSelectTab,
  unreadMatchesCount = 0
}) => {
  const tabs = [
    {
      id: 'events',
      label: 'Transmisiones y Eventos',
      icon: Video,
      description: 'Sesiones, Comisiones y Eventos de Patio'
    },
    {
      id: 'transcripts',
      label: 'Búsqueda en Transcripciones',
      icon: FileText,
      badge: unreadMatchesCount > 0 ? `${unreadMatchesCount}` : null,
      description: 'Búsqueda rápida por palabras clave y tiempos'
    },
    {
      id: 'deputies',
      label: 'Catálogo de Diputados',
      icon: Users,
      description: 'Directorio, comisiones y participaciones'
    },
    {
      id: 'ai',
      label: 'Asistente IA Gemini',
      icon: Sparkles,
      highlight: true,
      description: 'Resúmenes, transcripción y Q&A legislativo'
    },
    {
      id: 'nextcloud',
      label: 'Respaldo Nube MP4',
      icon: Cloud,
      description: 'Conexión a nube.congresonayarit.gob.mx'
    },
    {
      id: 'admin',
      label: 'Espacio Administrador',
      icon: ShieldCheck,
      admin: true,
      description: 'Bajar catálogo, subir datos y gestión'
    }
  ];

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4">
      <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto scrollbar-none py-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                isActive
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : tab.highlight
                  ? 'bg-purple-950/40 hover:bg-purple-900/50 text-purple-300 border border-purple-800/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : tab.highlight ? 'text-purple-400' : 'text-slate-400'}`} />
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="bg-amber-500 text-slate-950 font-bold text-[10px] px-1.5 py-0.2 rounded-full">
                      {tab.badge}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
