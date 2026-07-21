export type EventType = 'sesion' | 'comision' | 'evento_patio';

export type SessionType = 'ordinaria' | 'extraordinaria' | 'solemne' | 'instalacion' | 'permanente';

export type CommissionRole = 'Presidente' | 'Vicepresidente' | 'Secretario' | 'Vocal';

export interface CommissionAffiliation {
  name: string;
  role: CommissionRole;
}

export interface Deputy {
  id: string;
  name: string;
  title?: string;
  photoUrl: string;
  district: string;
  party: 'Morena' | 'PAN' | 'PRI' | 'PVEM' | 'MC' | 'PT' | 'Sin Partido';
  partyColor: string;
  commissions: CommissionAffiliation[];
  officialUrl: string;
  biography?: string;
  email?: string;
  phone?: string;
}

export interface TranscriptSegment {
  id: string;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  speakerId?: string; // Deputy ID if matched
  speakerName: string;
  speakerRole?: string;
  text: string;
  keywords?: string[];
}

export interface VideoEvent {
  id: string;
  title: string;
  eventType: EventType;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  duration: string;
  durationSeconds: number;
  commission?: string;
  sessionType?: SessionType;
  location: string;
  description: string;
  videoUrl: string;
  nextcloudPath: string;
  thumbnailUrl: string;
  transcript: TranscriptSegment[];
  summary?: string;
  keyTopics?: string[];
  featuredDeputies: string[]; // Deputy IDs
  status?: 'published' | 'draft';
}

export interface SearchFilter {
  query: string;
  eventType: EventType | 'all';
  commission: string | 'all';
  speakerId: string | 'all';
  dateFrom?: string;
  dateTo?: string;
}
