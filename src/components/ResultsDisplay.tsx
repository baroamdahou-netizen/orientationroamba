import { motion } from "motion/react";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from "recharts";
import { 
  Trophy, 
  Building2, 
  Target, 
  Info, 
  TrendingUp, 
  GraduationCap,
  Briefcase,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Coins,
  Brain,
  Sparkles,
  Zap,
  Heart,
  Wrench,
  Download,
  Printer
} from "lucide-react";
import { Recommendation, PsychotechResult, AnalysisResult } from "../types";

interface ResultsDisplayProps {
  analysisResult: AnalysisResult | null;
  psychotechResult?: PsychotechResult | null;
  userData?: { firstName: string; lastName: string };
  onSelectUniversity?: (id: number) => void;
  onSelectProgram?: (id: number) => void;
}

export function ResultsDisplay({ 
  analysisResult, 
  psychotechResult, 
  userData,
  onSelectUniversity,
  onSelectProgram
}: ResultsDisplayProps) {
  if (!analysisResult || analysisResult.recommendations.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
        <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Info className="text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Aucune recommandation trouvée</h3>
        <p className="text-slate-500">Veuillez vérifier vos notes et votre série de BAC.</p>
      </div>
    );
  }

  const { recommendations, analysis, strategicAdvice } = analysisResult;

  // Map university names to IDs for navigation
  const universityMap = new Map<string, number>();
  recommendations.forEach(r => {
    if (r.university && r.universityId) {
      universityMap.set(r.university, r.universityId);
    }
  });

  // Adjust recommendations based on psychotech profile
  const adjustedRecommendations = recommendations.map(rec => {
    let bonus = 0;
    if (psychotechResult && rec.trait) {
      const traitScore = psychotechResult[rec.trait];
      if (traitScore > 70) {
        bonus = Math.round((traitScore - 70) / 3);
      }
    }
    return { 
      ...rec, 
      compatibilityScore: Math.min(100, rec.compatibilityScore + bonus), 
      psychotechBonus: bonus 
    };
  }).sort((a, b) => b.compatibilityScore - a.compatibilityScore);

  // Identify Top 3 Universities
  const topUniversities = Array.from(new Set(adjustedRecommendations.map(r => r.university))).slice(0, 3);

  const handlePrint = () => {
    window.print();
  };

  // Radar data
  const radarData = Object.entries(analysis.skills).map(([skill, score]) => ({
    subject: skill,
    score: (score / 20) * 100,
    fullMark: 100
  }));

  return (
    <div className="space-y-10 print:space-y-6">
      {/* Print-only Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-6 mb-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-900">OrientationFaso</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">Rapport d'Analyse d'Orientation</p>
          </div>
          <div className="text-right text-xs text-slate-400 font-medium">
            Généré le {new Date().toLocaleDateString('fr-FR')}
          </div>
        </div>
      </div>

      {/* Header Info */}
      <div className="flex justify-between items-center print:hidden">
        <h2 className="text-3xl font-black text-slate-900">Résultats de l'Analyse</h2>
        <div className="flex gap-3">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-4 py-2 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
          >
            <Printer size={18} />
            Imprimer
          </button>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Download size={18} />
            Télécharger Rapport
          </button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 print:bg-white print:border-slate-200">
        <div className="bg-blue-600 p-4 rounded-2xl shadow-lg shadow-blue-200">
          <ShieldCheck className="text-white w-8 h-8" />
        </div>
        <div>
          <h4 className="text-xl font-bold text-blue-900 mb-1">Analyse d'Expertise Académique</h4>
          <p className="text-sm text-blue-700 leading-relaxed">
            {userData?.firstName && userData?.lastName 
              ? `Rapport d'orientation pour ${userData.firstName} ${userData.lastName}. ` 
              : ""}
            {analysis.profileSummary}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recommendations */}
        <div className="lg:col-span-2 space-y-10 print:col-span-3">
          
          {/* Section: The 12 Best Recommendations */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-amber-100 p-2 rounded-lg print:bg-slate-100">
                  <Trophy className="text-amber-600 w-5 h-5 print:text-slate-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Les 12 Meilleures Recommandations</h2>
              </div>
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Classées par réussite</span>
            </div>
            <div className="space-y-4">
              {adjustedRecommendations.slice(0, 12).map((rec, i) => (
                <RecommendationCard 
                  key={rec.id} 
                  rec={rec} 
                  index={i} 
                  isTop={i < 3} 
                  rank={i + 1}
                  onSelectUniversity={onSelectUniversity}
                  onSelectProgram={onSelectProgram}
                />
              ))}
            </div>
          </section>

          {/* Section 2: Top 3 Universities */}
          <section className="bg-slate-50 p-8 rounded-3xl border border-slate-100 print:bg-white print:border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Building2 className="text-blue-600 w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Top 3 Universités Conseillées</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topUniversities.map((uni, i) => {
                const uniId = universityMap.get(uni);
                return (
                  <button 
                    key={uni} 
                    onClick={() => uniId && onSelectUniversity?.(uniId)}
                    className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center text-center hover:border-blue-300 hover:shadow-md transition-all group"
                  >
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-3 text-blue-600 font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      {i + 1}
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{uni}</h4>
                    <p className="text-[10px] text-slate-500 mt-2 uppercase font-bold tracking-wider">Voir le profil</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 3: Other 7 Options - REMOVED AS WE UNIFIED THEM ABOVE */}
        </div>

        {/* Right Column: Analysis & Advice */}
        <div className="space-y-8 print:col-span-3 print:grid print:grid-cols-2 print:gap-8 print:space-y-0">
          {/* Radar Chart */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm print:border-slate-200 print:shadow-none">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <BarChart3 size={20} className="text-blue-600" />
              Radar de Compétences
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748B", fontSize: 8 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Profil"
                    dataKey="score"
                    stroke="#2563EB"
                    fill="#3B82F6"
                    fillOpacity={0.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Strategic Advice */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl print:bg-white print:text-slate-900 print:border print:border-slate-200 print:shadow-none">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 print:text-slate-900">
              <Zap size={20} className="text-yellow-400 print:text-amber-500" />
              Conseils Stratégiques
            </h3>
            <div className="space-y-4 text-sm text-slate-300 whitespace-pre-line leading-relaxed print:text-slate-600">
              {strategicAdvice}
            </div>
          </div>

          {/* Psychotech Profile */}
          {psychotechResult && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-900 rounded-2xl p-6 text-white shadow-xl print:bg-white print:text-slate-900 print:border print:border-slate-200 print:shadow-none print:col-span-2 print:mt-8"
            >
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 print:text-slate-900">
                <Brain size={20} className="text-emerald-400 print:text-emerald-600" />
                Profil Psychotechnique
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 print:grid-cols-3">
                {Object.entries(psychotechResult).map(([trait, score]) => (
                  <div key={trait} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold uppercase text-emerald-300 print:text-emerald-600">
                      <span>{trait}</span>
                      <span>{score}%</span>
                    </div>
                    <div className="h-1.5 bg-emerald-800 rounded-full overflow-hidden print:bg-slate-100">
                      <div className="h-full bg-emerald-400 print:bg-emerald-500" style={{ width: `${score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function RecommendationCard({ 
  rec, 
  index, 
  isTop = false,
  rank,
  onSelectUniversity,
  onSelectProgram
}: { 
  rec: any, 
  index: number, 
  isTop?: boolean,
  rank: number,
  onSelectUniversity?: (id: number) => void,
  onSelectProgram?: (id: number) => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden ${
        isTop ? "border-blue-200 ring-1 ring-blue-100" : "border-slate-100"
      }`}
    >
      {isTop && (
        <div className="absolute top-0 right-0 bg-blue-600 text-white px-4 py-1 rounded-bl-xl text-[10px] font-bold uppercase tracking-widest print:hidden">
          Priorité Haute
        </div>
      )}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-black text-xl ${
            isTop ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-slate-100 text-slate-400"
          }`}>
            {rank}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <button 
                onClick={() => onSelectProgram?.(rec.id)}
                className="text-xl font-bold text-slate-900 hover:text-blue-600 transition-colors text-left"
              >
                {rec.name}
              </button>
              {index === 0 && (
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Meilleur Choix
                </span>
              )}
              {rec.psychotechBonus > 0 && (
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                  <Sparkles size={10} /> Profil Match
                </span>
              )}
            </div>
            <button 
              onClick={() => rec.universityId && onSelectUniversity?.(rec.universityId)}
              className="flex items-center gap-2 text-slate-500 text-sm mb-3 hover:text-blue-600 transition-colors"
            >
              <Building2 size={14} />
              {rec.university}
            </button>
            
            <p className="text-slate-600 text-sm leading-relaxed">
              {rec.explanation}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col items-center justify-center sm:border-l border-slate-100 sm:pl-8 min-w-[120px]">
          <div className="text-3xl font-black text-blue-600">{rec.compatibilityScore}%</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Compatibilité</div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-50 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Metric icon={<TrendingUp size={12} className="text-emerald-500" />} label="Succès Prédit" value={rec.successPrediction} />
        <Metric icon={<Target size={12} className="text-blue-500" />} label="Difficulté" value={rec.difficulty} />
        <Metric icon={<Coins size={12} className="text-orange-500" />} label="Salaire" value={rec.salaryPotential} />
        <Metric icon={<Globe size={12} className="text-indigo-500" />} label="International" value={rec.internationalProspects ? "Excellentes" : "Modérées"} />
      </div>
    </motion.div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase">
        {icon}
        {label}
      </div>
      <span className="text-xs font-semibold text-slate-700">{value}</span>
    </div>
  );
}
