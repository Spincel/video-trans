import React, { useState } from 'react';
import { Deputy } from '../types';
import { X, Plus, Upload, User, Building, ExternalLink } from 'lucide-react';

interface AddDeputyModalProps {
  onClose: () => void;
  onAddDeputy: (deputy: Deputy) => void;
}

export const AddDeputyModal: React.FC<AddDeputyModalProps> = ({ onClose, onAddDeputy }) => {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [district, setDistrict] = useState('Distrito 1 - Tepic');
  const [party, setParty] = useState<'Morena' | 'PAN' | 'PRI' | 'PVEM' | 'MC' | 'PT' | 'Sin Partido'>('Morena');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400');
  const [officialUrl, setOfficialUrl] = useState('https://congresonayarit.gob.mx/diputados/');
  const [biography, setBiography] = useState('');

  // Commission inputs
  const [commission1Name, setCommission1Name] = useState('Gobernación y Puntos Constitucionales');
  const [commission1Role, setCommission1Role] = useState<'Presidente' | 'Vicepresidente' | 'Secretario' | 'Vocal'>('Presidente');

  const [commission2Name, setCommission2Name] = useState('Hacienda, Cuenta Pública y Presupuesto');
  const [commission2Role, setCommission2Role] = useState<'Presidente' | 'Vicepresidente' | 'Secretario' | 'Vocal'>('Vocal');

  const partyColors: Record<string, string> = {
    Morena: '#991B1B',
    PAN: '#1D4ED8',
    PRI: '#B91C1C',
    PVEM: '#15803D',
    MC: '#EA580C',
    PT: '#DC2626',
    'Sin Partido': '#475569'
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newDeputy: Deputy = {
      id: `dep-${Date.now()}`,
      name: name.startsWith('Dip. ') ? name : `Dip. ${name}`,
      title,
      photoUrl,
      district,
      party,
      partyColor: partyColors[party] || '#991B1B',
      commissions: [
        { name: commission1Name, role: commission1Role },
        { name: commission2Name, role: commission2Role }
      ],
      officialUrl,
      biography
    };

    onAddDeputy(newDeputy);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden my-auto">
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-amber-400" />
            Registrar Nuevo Diputado en el Catálogo
          </h2>

          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Nombre Completo del Diputado(a):</label>
            <input
              type="text"
              required
              placeholder="Ej. Dip. María Elena Gutiérrez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Distrito / Representación:</label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Grupo Parlamentario (Partido):</label>
              <select
                value={party}
                onChange={(e: any) => setParty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Morena">Morena</option>
                <option value="PAN">PAN</option>
                <option value="PRI">PRI</option>
                <option value="PVEM">PVEM</option>
                <option value="MC">MC</option>
                <option value="PT">PT</option>
                <option value="Sin Partido">Sin Partido</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">URL de la Fotografía del Diputado(a):</label>
            <input
              type="url"
              required
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Enlace a Página Web Oficial (Congreso):</label>
            <input
              type="url"
              required
              value={officialUrl}
              onChange={(e) => setOfficialUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-amber-300 font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Commissions */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="block text-slate-300 font-bold">Comisiones a las que pertenece:</span>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={commission1Name}
                onChange={(e) => setCommission1Name(e.target.value)}
                className="col-span-2 bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              />
              <select
                value={commission1Role}
                onChange={(e: any) => setCommission1Role(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              >
                <option value="Presidente">Presidente</option>
                <option value="Vicepresidente">Vicepresidente</option>
                <option value="Secretario">Secretario</option>
                <option value="Vocal">Vocal</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={commission2Name}
                onChange={(e) => setCommission2Name(e.target.value)}
                className="col-span-2 bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              />
              <select
                value={commission2Role}
                onChange={(e: any) => setCommission2Role(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
              >
                <option value="Presidente">Presidente</option>
                <option value="Vicepresidente">Vicepresidente</option>
                <option value="Secretario">Secretario</option>
                <option value="Vocal">Vocal</option>
              </select>
            </div>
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
              Guardar Diputado
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
