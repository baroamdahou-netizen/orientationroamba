import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  Plus, 
  LogOut, 
  Trash2, 
  Edit3, 
  Users, 
  FileText, 
  Settings,
  Eye,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building2,
  X,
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
  const [stats, setStats] = useState<any>(null);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [programForm, setProgramForm] = useState<Partial<Program>>({
    name: "",
    university: "",
    description: "",
    series_compatible: [],
    key_subjects: {},
    difficulty: "Moyen",
    career_paths: "",
    success_rate: 80,
    trait: "analytical"
  });
  const [availableUniversities, setAvailableUniversities] = useState<any[]>([]);

  useEffect(() => {
    const fetchUniList = async () => {
      try {
        const res = await fetch("/api/universities");
        const data = await res.json();
        setAvailableUniversities(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUniList();
  }, []);
  
  // Pagination for results
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUniversity, setFilterUniversity] = useState("");
  const [filterSeries, setFilterSeries] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [filterTrait, setFilterTrait] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "university" | "difficulty">("name");

  // Results Filters
  const [resultsFilterSeries, setResultsFilterSeries] = useState("");
  const [resultsSortBy, setResultsSortBy] = useState<"created_at" | "bac_series" | "gpa">("created_at");
  const [resultsSortOrder, setResultsSortOrder] = useState<"ASC" | "DESC">("DESC");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      setIsLoggedIn(true);
      fetchPrograms();
      fetchResults(currentPage, resultsFilterSeries, resultsSortBy, resultsSortOrder);
      fetchStats();
    }
  }, [currentPage, resultsFilterSeries, resultsSortBy, resultsSortOrder]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("admin_token")}` }
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await fetch("/api/programs");
      const data = await res.json();
      setPrograms(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchResults = async (
    page: number = 1, 
    series: string = "", 
    sort: string = "created_at", 
    order: string = "DESC"
  ) => {
    try {
      const url = `/api/admin/results?page=${page}&limit=100&series=${series}&sort=${sort}&order=${order}`;
      const res = await fetch(url, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("admin_token")}` }
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      if (data.results) {
        setResults(data.results);
        setTotalPages(data.totalPages);
        setTotalResults(data.totalCount);
      }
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

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const url = editingProgram ? `/api/admin/programs/${editingProgram.id}` : "/api/admin/programs";
      const method = editingProgram ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("admin_token")}`
        },
        body: JSON.stringify(programForm)
      });
      
      if (res.ok) {
        setIsProgramModalOpen(false);
        setEditingProgram(null);
        fetchPrograms();
        fetchStats();
      } else {
        const data = await res.json();
        alert(data.error || "Erreur lors de l'enregistrement");
      }
    } catch (err) {
      alert("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProgram = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette filière ?")) return;
    
    try {
      const res = await fetch(`/api/admin/programs/${id}`, {
        method: "DELETE",
        headers: { 
          "Authorization": `Bearer ${localStorage.getItem("admin_token")}`
        }
      });
      
      if (res.ok) {
        fetchPrograms();
        fetchStats();
      } else {
        const data = await res.json();
        alert(data.error || "Erreur lors de la suppression");
      }
    } catch (err) {
      alert("Erreur réseau");
    }
  };

  const openAddModal = () => {
    setEditingProgram(null);
    setProgramForm({
      name: "",
      university: "",
      description: "",
      series_compatible: [],
      key_subjects: { "Maths": 0.4, "Français": 0.3, "GPA": 0.3 },
      difficulty: "Moyen",
      career_paths: "",
      success_rate: 80,
      trait: "analytical"
    });
    setIsProgramModalOpen(true);
  };

  const openEditModal = (p: Program) => {
    setEditingProgram(p);
    setProgramForm(p);
    setIsProgramModalOpen(true);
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
    const matchesTrait = !filterTrait || p.trait === filterTrait;
    
    return matchesSearch && matchesUniversity && matchesSeries && matchesDifficulty && matchesTrait;
  }).sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "university") return a.university.localeCompare(b.university);
    if (sortBy === "difficulty") {
      const order = { "Facile": 1, "Moyen": 2, "Élevé": 3, "Très Élevé": 4 };
      return (order[a.difficulty as keyof typeof order] || 0) - (order[b.difficulty as keyof typeof order] || 0);
    }
    return 0;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setFilterUniversity("");
    setFilterSeries("");
    setFilterDifficulty("");
    setFilterTrait("");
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
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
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
          { label: "Total Filières", value: stats?.totalPrograms || programs.length, icon: <GraduationCap className="text-blue-600" /> },
          { label: "Analyses ce mois", value: stats?.analysesThisMonth || "...", icon: <FileText className="text-emerald-600" /> },
          { label: "Total Analyses", value: stats?.totalAnalyses || totalResults, icon: <Users className="text-orange-600" /> },
          { label: "Universités", value: stats?.totalUniversities || "...", icon: <Building2 className="text-purple-600" /> },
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
              {(searchQuery || filterUniversity || filterSeries || filterDifficulty || filterTrait) && (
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

            <select 
              className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              value={filterTrait}
              onChange={(e) => setFilterTrait(e.target.value)}
            >
              <option value="">Toutes les Compétences</option>
              <option value="analytical">Analytique</option>
              <option value="creative">Créative</option>
              <option value="social">Sociale</option>
              <option value="technical">Technique</option>
            </select>

            <select 
              className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white font-bold text-blue-600"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="name">Trier par Titre (A-Z)</option>
              <option value="university">Trier par Université</option>
              <option value="difficulty">Trier par Difficulté</option>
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
                <th className="px-6 py-4">Compétence</th>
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
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold px-2 py-1 rounded-full uppercase bg-slate-100 text-slate-600">
                        {p.trait === "analytical" ? "Analytique" : 
                         p.trait === "creative" ? "Créative" : 
                         p.trait === "social" ? "Sociale" : 
                         p.trait === "technical" ? "Technique" : p.trait}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => openEditModal(p)}
                          className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProgram(p.id)}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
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
          <div className="p-6 border-b border-slate-100 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Dernières Analyses</h3>
              <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-full">
                {totalResults} résultat(s)
              </span>
            </div>
            
            {/* Results Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select 
                className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={resultsFilterSeries}
                onChange={(e) => {
                  setResultsFilterSeries(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">Toutes les Séries</option>
                {allSeries.map(s => <option key={s} value={s}>Série {s}</option>)}
              </select>

              <select 
                className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white font-bold text-blue-600"
                value={resultsSortBy}
                onChange={(e) => {
                  setResultsSortBy(e.target.value as any);
                  setCurrentPage(1);
                }}
              >
                <option value="created_at">Trier par Date</option>
                <option value="bac_series">Trier par Série</option>
                <option value="gpa">Trier par Moyenne</option>
              </select>

              <select 
                className="p-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={resultsSortOrder}
                onChange={(e) => {
                  setResultsSortOrder(e.target.value as any);
                  setCurrentPage(1);
                }}
              >
                <option value="DESC">Ordre Décroissant</option>
                <option value="ASC">Ordre Croissant</option>
              </select>
            </div>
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
                  <th className="px-6 py-4 text-right">Actions</th>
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
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setSelectedResult(r)}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                        title="Voir détails"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-6 border-t border-slate-100 flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Page <span className="font-bold text-slate-900">{currentPage}</span> sur <span className="font-bold text-slate-900">{totalPages}</span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Program Modal */}
      <AnimatePresence>
        {isProgramModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-xl font-bold text-slate-900">
                  {editingProgram ? "Modifier la Filière" : "Ajouter une Filière"}
                </h3>
                <button 
                  onClick={() => setIsProgramModalOpen(false)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSaveProgram} className="flex-1 overflow-y-auto p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nom de la Filière</label>
                    <input 
                      type="text"
                      required
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={programForm.name}
                      onChange={(e) => setProgramForm({...programForm, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Université</label>
                    <select 
                      required
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      value={programForm.university}
                      onChange={(e) => setProgramForm({...programForm, university: e.target.value})}
                    >
                      <option value="">Sélectionner une université</option>
                      {availableUniversities.map(u => (
                        <option key={u.id} value={u.name}>{u.name} ({u.acronym})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Description</label>
                  <textarea 
                    required
                    rows={3}
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    value={programForm.description}
                    onChange={(e) => setProgramForm({...programForm, description: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Difficulté</label>
                    <select 
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      value={programForm.difficulty}
                      onChange={(e) => setProgramForm({...programForm, difficulty: e.target.value})}
                    >
                      {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Compétence Dominante</label>
                    <select 
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      value={programForm.trait}
                      onChange={(e) => setProgramForm({...programForm, trait: e.target.value as any})}
                    >
                      <option value="analytical">Analytique</option>
                      <option value="creative">Créative</option>
                      <option value="social">Sociale</option>
                      <option value="technical">Technique</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Taux de Réussite (%)</label>
                    <input 
                      type="number"
                      min="0"
                      max="100"
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                      value={programForm.success_rate}
                      onChange={(e) => setProgramForm({...programForm, success_rate: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Séries BAC Compatibles</label>
                  <div className="flex flex-wrap gap-2">
                    {allSeries.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          const current = programForm.series_compatible || [];
                          if (current.includes(s)) {
                            setProgramForm({...programForm, series_compatible: current.filter(x => x !== s)});
                          } else {
                            setProgramForm({...programForm, series_compatible: [...current, s]});
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          (programForm.series_compatible || []).includes(s)
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Débouchés (séparés par des virgules)</label>
                  <input 
                    type="text"
                    className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Ex: Développeur, Analyste, ..."
                    value={programForm.career_paths}
                    onChange={(e) => setProgramForm({...programForm, career_paths: e.target.value})}
                  />
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 -mx-8 -mb-8 mt-4">
                  <button 
                    type="button"
                    onClick={() => setIsProgramModalOpen(false)}
                    className="px-6 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    {loading && <Loader2 className="animate-spin" size={18} />}
                    Enregistrer
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Result Details Modal */}
      <AnimatePresence>
        {selectedResult && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Détails de l'Analyse</h3>
                  <p className="text-sm text-slate-500">ID: {selectedResult.id} • {new Date(selectedResult.created_at).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => setSelectedResult(null)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* User Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Utilisateur</span>
                    <p className="font-bold text-slate-900">{selectedResult.first_name} {selectedResult.last_name}</p>
                    <p className="text-sm text-slate-500">{selectedResult.user_email}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Profil Académique</span>
                    <p className="font-bold text-slate-900">Série {selectedResult.bac_series}</p>
                    <p className="text-sm text-blue-600 font-bold">Moyenne: {selectedResult.gpa}/20</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Localisation & Genre</span>
                    <p className="font-bold text-slate-900">{selectedResult.region}</p>
                    <p className="text-sm text-slate-500">{selectedResult.gender === 'M' ? 'Masculin' : 'Féminin'}</p>
                  </div>
                </div>

                {/* Grades */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <FileText size={18} className="text-blue-600" />
                    Notes Extraites
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {Object.entries(JSON.parse(selectedResult.grades || '{}')).map(([subject, grade]: [string, any]) => (
                      <div key={subject} className="border border-slate-100 p-3 rounded-xl text-center">
                        <span className="text-[10px] text-slate-400 font-bold block truncate" title={subject}>{subject}</span>
                        <span className="font-bold text-slate-900">{grade}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <GraduationCap size={18} className="text-emerald-600" />
                    Recommandations Générées
                  </h4>
                  <div className="space-y-3">
                    {JSON.parse(selectedResult.recommendations || '[]').map((rec: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-slate-400 text-xs border border-slate-100">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{rec.name}</p>
                            <p className="text-xs text-slate-500">{rec.university}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-blue-600">{rec.compatibilityScore}%</span>
                          <p className="text-[10px] text-slate-400 font-medium">Compatibilité</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button 
                  onClick={() => setSelectedResult(null)}
                  className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

