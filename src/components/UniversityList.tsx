import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Search, MapPin, ExternalLink, ArrowRight, GraduationCap, Heart } from "lucide-react";
import { University } from "../types";

interface UniversityListProps {
  onSelect: (id: number) => void;
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
}

export function UniversityList({ onSelect, favoriteIds, onToggleFavorite }: UniversityListProps) {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/universities")
      .then(res => res.json())
      .then(data => {
        setUniversities(data);
        setLoading(false);
      });
  }, []);

  const filtered = universities.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.acronym.toLowerCase().includes(search.toLowerCase()) ||
    u.location.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Rechercher une université (Nom, Acronyme, Ville)..."
          className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((u) => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group relative"
          >
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(u.id);
              }}
              className={`absolute top-4 right-4 p-2 rounded-full shadow-sm transition-all z-10 ${
                favoriteIds.includes(u.id) 
                  ? "bg-red-50 text-red-500" 
                  : "bg-white/80 backdrop-blur-sm text-slate-400 hover:text-red-500"
              }`}
            >
              <Heart size={20} fill={favoriteIds.includes(u.id) ? "currentColor" : "none"} />
            </button>

            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-slate-50 p-3 rounded-xl group-hover:bg-blue-50 transition-colors">
                  <GraduationCap className="text-blue-600" size={24} />
                </div>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-100">
                  Publique
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2">{u.name} ({u.acronym})</h3>
              <p className="text-slate-500 text-sm line-clamp-2 mb-4">{u.description}</p>
              
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-6">
                <MapPin size={16} />
                {u.location}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <a 
                  href={u.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 text-sm font-semibold flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  Site web <ExternalLink size={14} />
                </a>
                <button 
                  onClick={() => onSelect(u.id)}
                  className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
                >
                  Voir le profil
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
          <p className="text-slate-500">Aucune université ne correspond à votre recherche.</p>
        </div>
      )}
    </div>
  );
}
