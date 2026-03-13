import { motion } from "motion/react";
import { ArrowRight, ShieldCheck, BarChart3, FileText, GraduationCap, Brain } from "lucide-react";

interface HeroProps {
  onStart: () => void;
  onViewUniversities: () => void;
}

export function Hero({ onStart, onViewUniversities }: HeroProps) {
  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold border border-blue-100"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Session d'orientation 2025-2026 ouverte
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Tracez votre avenir avec <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-600">
            précision et intelligence
          </span>
        </h1>
        
        <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          La première plateforme nationale d'orientation au Burkina Faso alignée sur les critères de <strong>Campus Faso</strong> pour une analyse scientifique de vos performances académiques.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button 
            onClick={onStart}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 group"
          >
            Analyser mon relevé
            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
            onClick={onViewUniversities}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all"
          >
            Voir les universités
          </button>
        </div>

        <div className="pt-8">
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'test' }))}
            className="inline-flex items-center gap-2 text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
          >
            <Brain className="w-5 h-5" />
            Pas encore sûr ? Faites le test d'orientation psychotechnique
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <BarChart3 className="text-blue-600" />, label: "Taux d'échec réduit", value: "45%", sub: "Grâce à une meilleure orientation" },
          { icon: <ShieldCheck className="text-emerald-600" />, label: "Analyse Scientifique", value: "100%", sub: "Basée sur les coefficients réels" },
          { icon: <FileText className="text-orange-600" />, label: "Filières Répertoriées", value: "150+", sub: "Dans toutes les universités du pays" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
              {stat.icon}
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
            <div className="font-semibold text-slate-800 mb-2">{stat.label}</div>
            <div className="text-sm text-slate-500">{stat.sub}</div>
          </motion.div>
        ))}
      </section>

      {/* Mission Section */}
      <section className="bg-blue-900 rounded-3xl p-12 text-white overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-bold mb-6">Notre Mission Nationale</h2>
          <p className="text-blue-100 text-lg leading-relaxed mb-8">
            L'échec universitaire au Burkina Faso n'est pas une fatalité, mais souvent le résultat d'un manque d'information. 
            Notre algorithme analyse vos points forts pour vous proposer les parcours où vous avez le plus de chances de réussir.
          </p>
          <ul className="space-y-4">
            {["Transparence totale des critères", "Test psychotechnique inclus", "Accès gratuit pour tous les bacheliers", "Données mises à jour en temps réel"].map((item, i) => (
              <li key={i} className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-1 rounded-full">
                  <ArrowRight size={16} className="text-emerald-400" />
                </div>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-800 to-transparent hidden lg:block"></div>
        <GraduationCap className="absolute -bottom-10 -right-10 w-64 h-64 text-blue-800 opacity-20 rotate-12" />
      </section>
    </div>
  );
}
