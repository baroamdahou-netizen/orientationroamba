import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  LayoutDashboard, 
  Plus, 
  LogOut, 
  Trash2, 
  Edit3, 
  Users, 
  FileText, 
  Settings,
  Search,
  Loader2,
  GraduationCap
} from "lucide-react";
import { Program } from "../types";

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [programs, setPrograms] = useState<Program[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"programs" | "results">("programs");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUniversity, setFilterUniversity] = useState("");
  const [filterSeries, setFilterSeries] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      setIsLoggedIn(true);
      fetchPrograms();
      fetchResults();
    }
  }, []);

  const fetchPrograms = async () => {
    try {
      const res = await fetch("/api/programs");
      const data = await res.json();
      setPrograms(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResults = async () => {
    try {
      const res = await fetch("/api/admin/results", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("admin_token")}` }
      });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.token) {
        localStorage.setItem("admin_token", data.token);
        setIsLoggedIn(true);
        fetchPrograms();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const filteredPrograms = programs.filter(p => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(searchLower) || 
                         p.university.toLowerCase().includes(searchLower) ||
                         p.series_compatible.some(s => s.toLowerCase().includes(searchLower)) ||
                         p.difficulty.toLowerCase().includes(searchLower);
    const matchesUniversity = !filterUniversity || p.university === filterUniversity;
    const matchesSeries = !filterSeries || p.series_compatible.includes(filterSeries);
    const matchesDifficulty = !filterDifficulty || p.difficulty === filterDifficulty;
    
    return matchesSearch && matchesUniversity && matchesSeries && matchesDifficulty;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setFilterUniversity("");
    setFilterSeries("");
    setFilterDifficulty("");
  };

  const universities = Array.from(new Set(programs.map(p => p.university))).sort();
  const allSeries = Array.from(new Set(programs.flatMap(p => p.series_compatible))).sort();
  const difficulties = Array.from(new Set(programs.map(p => p.difficulty))).sort();

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <div className="text-center mb-8">
            <div className="bg-blue-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Espace Administration</h2>
            <p className="text-slate-500 text-sm">Accès réservé aux administrateurs autorisés</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Identifiant</label>
              <input 
                type="text" 
                className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Mot de passe</label>
              <input 
                type="password" 
                className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="animate-spin" size={18} />}
              Se connecter
            </button>
          </form>
          <p className="text-center text-xs text-slate-400 mt-8">
            Identifiants démo: admin / admin123
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Tableau de Bord</h2>
          <p className="text-slate-500">Gérez les filières et les coefficients d'orientation.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            <Plus size={18} />
            Nouvelle Filière
          </button>
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 bg-white text-red-600 border border-red-100 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Filières", value: programs.length, icon: <GraduationCap className="text-blue-600" /> },
          { label: "Analyses ce mois", value: "1,284", icon: <FileText className="text-emerald-600" /> },
          { label: "Utilisateurs actifs", value: "856", icon: <Users className="text-orange-600" /> },
          { label: "Taux de satisfaction", value: "92%", icon: <Settings className="text-purple-600" /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-slate-50 p-2 rounded-lg">{stat.icon}</div>
            </div>
            <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
            <div className="text-sm text-slate-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-100">
        <button 
          onClick={() => setActiveTab("programs")}
          className={`pb-4 px-2 font-bold text-sm transition-colors relative ${activeTab === "programs" ? "text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          Filières
          {activeTab === "programs" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveTab("results")}
          className={`pb-4 px-2 font-bold text-sm transition-colors relative ${activeTab === "results" ? "text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
        >
          Analyses Utilisateurs
          {activeTab === "results" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
      </div>

      {activeTab === "programs" ? (
        <>
          {/* Programs Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <h3 className="font-bold text-slate-900">Liste des Filières</h3>
              <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-full">
                {filteredPrograms.length} résultat(s)
              </span>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Rechercher une filière, ville..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              {(searchQuery || filterUniversity || filterSeries || filterDifficulty) && (
                <button 
                  onClick={resetFilters}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold whitespace-nowrap"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          </div>
          
          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <select 
              className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={filterUniversity}
              onChange={(e) => setFilterUniversity(e.target.value)}
            >
              <option value="">Toutes les Universités</option>
              {universities.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
            
            <select 
              className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={filterSeries}
              onChange={(e) => setFilterSeries(e.target.value)}
            >
              <option value="">Toutes les Séries</option>
              {allSeries.map(s => <option key={s} value={s}>Série {s}</option>)}
            </select>
            
            <select 
              className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
            >
              <option value="">Toutes les Difficultés</option>
              {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
              <tr>
                <th className="px-6 py-4">Filière</th>
                <th className="px-6 py-4">Université</th>
                <th className="px-6 py-4">Séries</th>
                <th className="px-6 py-4">Difficulté</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPrograms.length > 0 ? (
                filteredPrograms.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{p.name}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{p.university}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {p.series_compatible.map(s => (
                          <span key={s} className="bg-slate-100 text-slate-600 text-[10px] font-bold px-1.5 py-0.5 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
                        p.difficulty === "Élevé" ? "bg-red-100 text-red-700" : 
                        p.difficulty === "Moyen" ? "bg-orange-100 text-orange-700" : 
                        "bg-emerald-100 text-emerald-700"
                      }`}>
                        {p.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit3 size={16} /></button>
                        <button className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                    Aucune filière ne correspond à vos critères de recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-bold text-slate-900">Dernières Analyses</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                <tr>
                  <th className="px-6 py-4">Utilisateur</th>
                  <th className="px-6 py-4">Série</th>
                  <th className="px-6 py-4">Moyenne</th>
                  <th className="px-6 py-4">Région</th>
                  <th className="px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">{r.first_name} {r.last_name}</span>
                        <span className="text-xs text-slate-500">{r.user_email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{r.bac_series}</td>
                    <td className="px-6 py-4 font-bold text-blue-600">{r.gpa}/20</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{r.region}</td>
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ShieldCheck({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
