import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  GraduationCap, 
  Search, 
  FileText, 
  BarChart3, 
  ShieldCheck, 
  ArrowRight,
  ChevronLeft,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  LayoutDashboard,
  Brain,
  Heart
} from "lucide-react";
import { AnalysisForm } from "./components/AnalysisForm";
import { ResultsDisplay } from "./components/ResultsDisplay";
import { Hero } from "./components/Hero";
import { AdminDashboard } from "./components/AdminDashboard";
import { PsychotechTest } from "./components/PsychotechTest";
import { UniversityList } from "./components/UniversityList";
import { UniversityProfile } from "./components/UniversityProfile";
import { ProgramProfile } from "./components/ProgramProfile";
import { FavoritesView } from "./components/FavoritesView";
import { Recommendation, PsychotechResult, AnalysisResult } from "./types";

type View = "home" | "analyze" | "results" | "admin" | "test" | "universities" | "favorites" | "program";

export default function App() {
  const [view, setView] = useState<View>("home");
  const [selectedUniversityId, setSelectedUniversityId] = useState<number | null>(null);
  const [selectedProgramId, setSelectedProgramId] = useState<number | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [userData, setUserData] = useState<{ firstName: string; lastName: string; email?: string } | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(localStorage.getItem("user_email"));
  const [psychotechResult, setPsychotechResult] = useState<PsychotechResult | null>(null);
  const [guestId, setGuestId] = useState<string>(() => {
    let id = localStorage.getItem("guest_id");
    if (!id) {
      id = "guest_" + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("guest_id", id);
    }
    return id;
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [favoriteUniversityIds, setFavoriteUniversityIds] = useState<number[]>([]);
  const [favoriteProgramIds, setFavoriteProgramIds] = useState<number[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (token) setIsAdmin(true);

    const identifier = userEmail || guestId;
    fetch(`/api/favorites?email=${encodeURIComponent(identifier)}`)
      .then(res => res.json())
      .then(data => {
        setFavoriteUniversityIds(data.universities.map((u: any) => u.id));
        setFavoriteProgramIds(data.programs.map((p: any) => p.id));
      });

    const handleNavigate = (e: any) => {
      setView(e.detail);
    };
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, [userEmail]);

  const handleAnalysisComplete = (result: AnalysisResult, user: { firstName: string; lastName: string; email: string }) => {
    setAnalysisResult(result);
    setUserData(user);
    setUserEmail(user.email);
    localStorage.setItem("user_email", user.email);
    setView("results");
  };

  const toggleFavorite = async (id: number, type: 'university' | 'program') => {
    const identifier = userEmail || guestId;
    try {
      const res = await fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier, itemId: id, itemType: type })
      });
      const data = await res.json();
      if (data.status === "added") {
        if (type === 'university') setFavoriteUniversityIds(prev => [...prev, id]);
        else setFavoriteProgramIds(prev => [...prev, id]);
      } else {
        if (type === 'university') setFavoriteUniversityIds(prev => prev.filter(fid => fid !== id));
        else setFavoriteProgramIds(prev => prev.filter(fid => fid !== id));
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    setIsAdmin(false);
    setView("home");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => setView("home")}
            >
              <div className="bg-blue-600 p-2 rounded-lg">
                <GraduationCap className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight text-blue-900">
                Orientation<span className="text-emerald-600">Faso</span>
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => setView("home")} className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Accueil</button>
              <button onClick={() => setView("universities")} className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Universités</button>
              <button onClick={() => setView("analyze")} className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Analyser mon relevé</button>
              <button onClick={() => setView("test")} className="text-slate-600 hover:text-blue-600 font-medium transition-colors">Test d'Orientation</button>
              <button onClick={() => setView("favorites")} className="flex items-center gap-2 text-red-600 hover:text-red-700 font-semibold">
                <Heart size={18} fill={(favoriteUniversityIds.length > 0 || favoriteProgramIds.length > 0) ? "currentColor" : "none"} />
                Favoris
              </button>
              {isAdmin ? (
                <button onClick={() => setView("admin")} className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-semibold">
                  <LayoutDashboard size={18} />
                  Dashboard
                </button>
              ) : (
                <button onClick={() => setView("admin")} className="text-slate-400 hover:text-slate-600 transition-colors">Admin</button>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-4">
                <button onClick={() => { setView("home"); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Accueil</button>
                <button onClick={() => { setView("universities"); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Universités</button>
                <button onClick={() => { setView("analyze"); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Analyser mon relevé</button>
                <button onClick={() => { setView("test"); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Test d'Orientation</button>
                <button onClick={() => { setView("favorites"); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-semibold">Mes Favoris</button>
                <button onClick={() => { setView("admin"); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Admin</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {view === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Hero 
                onStart={() => setView("analyze")} 
                onViewUniversities={() => setView("universities")}
              />
            </motion.div>
          )}

          {view === "universities" && (
            <motion.div
              key="universities"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="mb-8 flex items-center gap-4">
                <button 
                  onClick={() => {
                    if (selectedUniversityId) {
                      setSelectedUniversityId(null);
                    } else {
                      setView("home");
                    }
                  }}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <ChevronLeft />
                </button>
                <h1 className="text-3xl font-bold text-slate-900">
                  {selectedUniversityId ? "Profil de l'université" : "Universités du Burkina Faso"}
                </h1>
              </div>
              
              {selectedUniversityId ? (
                <UniversityProfile 
                  id={selectedUniversityId} 
                  onBack={() => setSelectedUniversityId(null)} 
                  isFavorite={favoriteUniversityIds.includes(selectedUniversityId)}
                  onToggleFavorite={(id) => toggleFavorite(id, 'university')}
                  onSelectProgram={(programId) => {
                    setSelectedProgramId(programId);
                    setView("program");
                  }}
                />
              ) : (
                <UniversityList 
                  onSelect={(id) => setSelectedUniversityId(id)} 
                  favoriteIds={favoriteUniversityIds}
                  onToggleFavorite={(id) => toggleFavorite(id, 'university')}
                />
              )}
            </motion.div>
          )}

          {view === "favorites" && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <FavoritesView 
                email={userEmail || guestId} 
                onSelectUniversity={(id) => {
                  setSelectedUniversityId(id);
                  setView("universities");
                }}
                onSelectProgram={(programId, universityId) => {
                  setSelectedProgramId(programId);
                  setSelectedUniversityId(universityId);
                  setView("program");
                }}
                onBack={() => setView("home")}
              />
            </motion.div>
          )}

          {view === "analyze" && (
            <motion.div
              key="analyze"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-3xl mx-auto"
            >
              <div className="mb-8 flex items-center gap-4">
                <button 
                  onClick={() => setView("home")}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <ChevronLeft />
                </button>
                <h1 className="text-3xl font-bold text-slate-900">Analyse de profil académique</h1>
              </div>
              <AnalysisForm onComplete={handleAnalysisComplete} />
            </motion.div>
          )}

          {view === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setView("analyze")}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <ChevronLeft />
                  </button>
                  <h1 className="text-3xl font-bold text-slate-900">Vos Recommandations</h1>
                </div>
                <div className="flex gap-3">
                  {!psychotechResult && (
                    <button 
                      onClick={() => setView("test")}
                      className="flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-200 transition-colors font-semibold"
                    >
                      <Brain size={18} />
                      Affiner avec le Test
                    </button>
                  )}
                  <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                    <Download size={18} />
                    Télécharger PDF
                  </button>
                </div>
              </div>
              <ResultsDisplay 
                analysisResult={analysisResult} 
                psychotechResult={psychotechResult} 
                userData={userData || undefined} 
                onSelectUniversity={(id) => {
                  setSelectedUniversityId(id);
                  setView("universities");
                }}
                onSelectProgram={(id) => {
                  setSelectedProgramId(id);
                  const program = analysisResult?.recommendations.find(r => r.id === id);
                  if (program?.universityId) {
                    setSelectedUniversityId(program.universityId);
                  }
                  setView("program");
                }}
              />
            </motion.div>
          )}

          {view === "test" && (
            <motion.div
              key="test"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8 flex items-center gap-4 max-w-2xl mx-auto">
                <button 
                  onClick={() => setView(analysisResult ? "results" : "home")}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <ChevronLeft />
                </button>
                <h1 className="text-3xl font-bold text-slate-900">Test Psychotechnique</h1>
              </div>
              <PsychotechTest onComplete={(res) => {
                setPsychotechResult(res);
                setView(analysisResult ? "results" : "home");
              }} />
            </motion.div>
          )}

          {view === "program" && selectedProgramId !== null && selectedUniversityId !== null && (
            <motion.div
              key="program"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ProgramProfile 
                programId={selectedProgramId}
                universityId={selectedUniversityId}
                onBack={() => setView("universities")}
                isFavorite={favoriteProgramIds.includes(selectedProgramId)}
                onToggleFavorite={(id) => toggleFavorite(id, 'program')}
              />
            </motion.div>
          )}

          {view === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AdminDashboard onLogout={logout} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <GraduationCap className="text-blue-500 w-6 h-6" />
                <span className="text-xl font-bold text-white">OrientationFaso</span>
              </div>
              <p className="text-sm leading-relaxed">
                Une initiative nationale pour l'excellence académique au Burkina Faso. 
                Réduire l'échec universitaire par une orientation scientifique et transparente.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-6 uppercase tracking-wider text-sm">Liens Utiles</h3>
              <ul className="space-y-4 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Ministère de l'Enseignement Supérieur</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Campus Faso</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Guide du Bachelier</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-6 uppercase tracking-wider text-sm">Contact & Support</h3>
              <p className="text-sm mb-4">Besoin d'aide pour votre orientation ?</p>
              <a href="mailto:support@orientationfaso.bf" className="text-blue-400 hover:underline">support@orientationfaso.bf</a>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 text-center text-xs">
            © {new Date().getFullYear()} Orientation Faso. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
}
