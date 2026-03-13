import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  ChevronLeft, 
  BookOpen, 
  Target, 
  Briefcase, 
  BarChart3, 
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Building2,
  Users,
  Clock,
  Award,
  Heart
} from "lucide-react";
import { Program, University } from "../types";

interface ProgramProfileProps {
  programId: number;
  universityId: number;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}

export function ProgramProfile({ programId, universityId, onBack, isFavorite, onToggleFavorite }: ProgramProfileProps) {
  const [program, setProgram] = useState<Program | null>(null);
  const [university, setUniversity] = useState<University | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const uniRes = await fetch(`/api/universities/${universityId}`);
        const uniData = await uniRes.json();
        setUniversity(uniData);
        
        const prog = uniData.programs?.find((p: Program) => p.id === programId);
        setProgram(prog || null);
      } catch (err) {
        console.error("Error fetching program data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [programId, universityId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!program || !university) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500">Filière non trouvée.</p>
        <button onClick={onBack} className="mt-4 text-blue-600 font-semibold">Retour</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-semibold transition-colors group"
      >
        <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Retour au profil de l'université
      </button>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 md:p-12 text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">
                  {university.acronym}
                </span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  program.difficulty === 'Élevé' ? 'bg-red-500/20 text-red-100 border-red-500/30' : 
                  program.difficulty === 'Moyen' ? 'bg-orange-500/20 text-orange-100 border-orange-500/30' : 
                  'bg-emerald-500/20 text-emerald-100 border-emerald-500/30'
                }`}>
                  Difficulté: {program.difficulty}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
                {program.name}
              </h1>
              <div className="flex items-center gap-2 text-blue-100">
                <Building2 size={18} />
                <span className="font-medium">{university.name}</span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center min-w-[160px] relative">
              <button 
                onClick={() => onToggleFavorite(program.id)}
                className={`absolute -top-3 -right-3 p-2 rounded-full shadow-lg transition-all ${
                  isFavorite ? "bg-red-500 text-white" : "bg-white text-slate-400 hover:text-red-500"
                }`}
              >
                <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
              </button>
              <div className="text-4xl font-black mb-1">{program.success_rate}%</div>
              <div className="text-xs font-bold uppercase tracking-widest opacity-80">Taux de réussite</div>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <BookOpen className="text-blue-600" />
                Description du programme
              </h2>
              <p className="text-slate-600 leading-relaxed text-lg">
                {program.description}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <Target className="text-emerald-600" />
                Matières clés et coefficients
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(program.key_subjects).map(([subject, coef]) => (
                  <div key={subject} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="font-semibold text-slate-700">{subject}</span>
                    <span className="bg-white px-3 py-1 rounded-lg shadow-sm font-bold text-blue-600 border border-slate-100">
                      Coef. {coef}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <Briefcase className="text-indigo-600" />
                Débouchés professionnels
              </h2>
              <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
                <p className="text-slate-700 leading-relaxed">
                  {program.career_paths}
                </p>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-6">
              <h3 className="font-bold text-slate-900 uppercase text-xs tracking-widest">Informations Admission</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-400 uppercase">Séries compatibles</div>
                  <div className="flex flex-wrap gap-2">
                    {program.series_compatible.map(s => (
                      <span key={s} className="bg-white text-blue-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-100 shadow-sm">
                        Série {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Clock size={18} className="text-slate-400" />
                    <span className="text-sm font-medium">Durée: 3 ans (Licence)</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Award size={18} className="text-slate-400" />
                    <span className="text-sm font-medium">Diplôme: Licence Professionnelle</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Users size={18} className="text-slate-400" />
                    <span className="text-sm font-medium">Capacité: ~150 places / an</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-emerald-900 text-white p-6 rounded-2xl shadow-lg shadow-emerald-100 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <AlertCircle size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Conseil d'orientation</span>
              </div>
              <p className="text-sm text-emerald-100 leading-relaxed">
                Cette filière demande une forte aptitude en {Object.keys(program.key_subjects)[0]} et {Object.keys(program.key_subjects)[1]}. Assurez-vous d'avoir de bonnes bases avant de postuler.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
