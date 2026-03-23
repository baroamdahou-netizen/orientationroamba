import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  ChevronLeft, 
  MapPin, 
  ExternalLink, 
  GraduationCap, 
  BookOpen, 
  ShieldCheck, 
  Users, 
  BarChart3, 
  ArrowRight,
  Globe,
  Building2,
  CheckCircle2,
  Heart,
  Briefcase,
  ArrowUpDown
} from "lucide-react";
import { University, Program } from "../types";

interface UniversityProfileProps {
  id: number;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onSelectProgram: (programId: number) => void;
}

export function UniversityProfile({ id, onBack, isFavorite, onToggleFavorite, onSelectProgram }: UniversityProfileProps) {
  const [university, setUniversity] = useState<University | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"name" | "name_desc" | "difficulty_asc" | "difficulty_desc" | "success_rate_asc" | "success_rate_desc">("name");

  useEffect(() => {
    fetch(`/api/universities/${id}`)
      .then(res => res.json())
      .then(data => {
        setUniversity(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!university) return null;

  const difficultyMap: Record<string, number> = {
    "Facile": 1,
    "Moyen": 2,
    "Élevé": 3,
    "Très Élevé": 4
  };

  const sortedPrograms = university.programs ? [...university.programs].sort((a, b) => {
    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    } else if (sortBy === "name_desc") {
      return b.name.localeCompare(a.name);
    } else if (sortBy === "difficulty_asc") {
      const diffA = difficultyMap[a.difficulty] || 0;
      const diffB = difficultyMap[b.difficulty] || 0;
      return diffA - diffB;
    } else if (sortBy === "difficulty_desc") {
      const diffA = difficultyMap[a.difficulty] || 0;
      const diffB = difficultyMap[b.difficulty] || 0;
      return diffB - diffA;
    } else if (sortBy === "success_rate_asc") {
      return a.success_rate - b.success_rate;
    } else if (sortBy === "success_rate_desc") {
      return b.success_rate - a.success_rate;
    }
    return 0;
  }) : [];

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <section className="relative bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-emerald-600/5 opacity-50"></div>
        <div className="relative p-8 md:p-12">
          <button 
            onClick={onBack}
            className="mb-8 flex items-center gap-2 text-slate-500 hover:text-blue-600 font-semibold transition-colors group"
          >
            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Retour aux universités
          </button>

          <div className="flex flex-col md:flex-row gap-10 items-start">
            <div className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-50 w-full md:w-auto flex justify-center">
              <img 
                src={university.logo_url} 
                alt={university.acronym} 
                className="w-32 h-32 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap gap-3">
                <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full border border-blue-100">
                  Université Publique
                </span>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-1">
                  <MapPin size={12} /> {university.location}
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                {university.name} <span className="text-blue-600">({university.acronym})</span>
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
                {university.description}
              </p>
              <div className="flex flex-wrap gap-6 pt-4">
                <a 
                  href={university.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                >
                  <Globe size={18} />
                  Visiter le site officiel
                  <ExternalLink size={16} />
                </a>
                <button 
                  onClick={() => onToggleFavorite(university.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all border ${
                    isFavorite 
                      ? "bg-red-50 text-red-600 border-red-100" 
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
                  {isFavorite ? "Dans mes favoris" : "Ajouter aux favoris"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Faculties & Requirements */}
        <div className="lg:col-span-2 space-y-8">
          {/* Faculties */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                <Building2 size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Unités de Formation et de Recherche (UFR)</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {university.faculties.map((faculty, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors group">
                  <div className="bg-white p-2 rounded-lg shadow-sm group-hover:text-blue-600 transition-colors">
                    <BookOpen size={18} />
                  </div>
                  <span className="font-semibold text-slate-700">{faculty}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Programs Offered */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
                  <GraduationCap size={24} />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Filières et Formations</h2>
              </div>
              
              <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                <ArrowUpDown size={14} className="text-slate-400 ml-2" />
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-sm font-bold text-slate-600 outline-none pr-2 cursor-pointer"
                >
                  <option value="name">Titre (A-Z)</option>
                  <option value="name_desc">Titre (Z-A)</option>
                  <option value="difficulty_asc">Difficulté (Croissant)</option>
                  <option value="difficulty_desc">Difficulté (Décroissant)</option>
                  <option value="success_rate_desc">Taux de réussite (Élevé → Faible)</option>
                  <option value="success_rate_asc">Taux de réussite (Faible → Élevé)</option>
                </select>
              </div>
            </div>

            {/* Clickable Column Headers */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 rounded-xl border border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <button 
                onClick={() => setSortBy(sortBy === "name" ? "name_desc" : "name")}
                className={`col-span-6 flex items-center gap-1.5 hover:text-blue-600 transition-colors ${sortBy.startsWith("name") ? "text-blue-600" : ""}`}
              >
                Nom de la filière
                <ArrowUpDown size={12} />
              </button>
              <button 
                onClick={() => setSortBy(sortBy === "difficulty_asc" ? "difficulty_desc" : "difficulty_asc")}
                className={`col-span-3 flex items-center gap-1.5 hover:text-blue-600 transition-colors ${sortBy.startsWith("difficulty") ? "text-blue-600" : ""}`}
              >
                Difficulté
                <ArrowUpDown size={12} />
              </button>
              <button 
                onClick={() => setSortBy(sortBy === "success_rate_desc" ? "success_rate_asc" : "success_rate_desc")}
                className={`col-span-3 flex items-center gap-1.5 hover:text-blue-600 transition-colors ${sortBy.startsWith("success_rate") ? "text-blue-600" : ""}`}
              >
                Taux de réussite
                <ArrowUpDown size={12} />
              </button>
            </div>

            <div className="space-y-4">
              {sortedPrograms.length > 0 ? (
                sortedPrograms.map((program) => (
                  <div key={program.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:shadow-md transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {program.name} 
                          <span className="ml-2 text-slate-400 font-medium text-sm">— {university.acronym}</span>
                        </h3>
                        <div className="flex items-center gap-4 mt-1">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                            program.difficulty === 'Élevé' ? 'bg-red-50 text-red-700 border-red-100' : 
                            program.difficulty === 'Moyen' ? 'bg-orange-50 text-orange-700 border-orange-100' : 
                            'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                            Difficulté: {program.difficulty}
                          </span>
                          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                            <BarChart3 size={12} /> Taux de réussite: {program.success_rate}%
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => onSelectProgram(program.id)}
                        className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-xl font-bold border border-blue-100 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      >
                        Voir le détail
                        <ArrowRight size={16} />
                      </button>
                    </div>
                    <p className="text-slate-600 text-sm mb-6 leading-relaxed">{program.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Briefcase size={12} /> Débouchés
                        </h4>
                        <p className="text-slate-700 text-xs leading-relaxed line-clamp-2">{program.career_paths}</p>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <BookOpen size={12} /> Matières clés & Coef.
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(program.key_subjects).map(([subject, coef]) => (
                            <div 
                              key={subject} 
                              className="flex items-center gap-1.5 bg-white text-slate-600 text-[10px] font-bold px-2 py-1 rounded-lg border border-slate-200 shadow-sm hover:border-blue-200 transition-colors cursor-help"
                              title={`Coefficient: ${coef}`}
                            >
                              <span>{subject}</span>
                              <span className="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-md border border-blue-100">
                                {coef}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Séries compatibles
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {program.series_compatible.map(s => (
                            <span key={s} className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-100">
                              Série {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-center py-8">Aucune filière répertoriée pour le moment.</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Admission Requirements & Stats */}
        <div className="space-y-8">
          {/* Admission Requirements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-slate-200 space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">
                <ShieldCheck size={24} />
              </div>
              <h2 className="text-xl font-bold">Conditions d'Admission</h2>
            </div>
            <ul className="space-y-4">
              {university.admission_requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                  <div className="bg-emerald-500/20 p-1 rounded-full shrink-0 mt-0.5">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  </div>
                  {req}
                </li>
              ))}
            </ul>
            <div className="pt-6 border-t border-slate-800">
              <p className="text-xs text-slate-400 italic">
                * Les conditions peuvent varier selon les filières spécifiques et les quotas annuels fixés par Campus Faso.
              </p>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                <Users size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">45k+</div>
                <div className="text-xs text-slate-500 font-medium">Étudiants inscrits</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
              <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
                <BookOpen size={24} />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">120+</div>
                <div className="text-xs text-slate-500 font-medium">Formations disponibles</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
