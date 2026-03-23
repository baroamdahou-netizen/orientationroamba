import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Upload, ArrowRight, CheckCircle2, AlertCircle, Loader2, X, Sparkles } from "lucide-react";
import { AnalysisData, Recommendation, UserGrades, AnalysisResult, PsychotechResult } from "../types";
import { REGIONS_BF, CURRENT_YEAR } from "../constants";
import { suggestSubjects } from "../services/geminiService";

interface AnalysisFormProps {
  onComplete: (result: AnalysisResult, userData: { firstName: string; lastName: string; email: string }) => void;
  psychotechResult?: PsychotechResult | null;
}

const BAC_SERIES = [
  "",
  "A1", "A2", "A3", "A4", 
  "C", "D", "E", 
  "F1", "F2", "F3", "F4", 
  "G1", "G2", "H",
  "BAC Pro Télécom",
  "BAC Pro Génie Civil",
  "BAC Pro Maintenance",
  "BAC Pro Électrotechnique",
  "BAC Pro Comptabilité",
  "Autre"
];

const SERIES_SUBJECTS: Record<string, string[]> = {
  "A1": ["Français", "Philosophie", "Histoire-Géo", "Anglais", "LV2 (All/Esp)", "Maths", "EPS", "Littérature"],
  "A2": ["Français", "Philosophie", "Histoire-Géo", "Anglais", "LV2 (All/Esp)", "Maths", "EPS"],
  "A3": ["Français", "Philosophie", "Histoire-Géo", "Anglais", "LV2 (All/Esp)", "Maths", "EPS", "Arts/Musique"],
  "A4": ["Français", "Philosophie", "Histoire-Géo", "Anglais", "LV2 (All/Esp)", "Maths", "EPS"],
  "C": ["Maths", "PC", "SVT", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "D": ["SVT", "Maths", "PC", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "E": ["Maths", "PC", "Construction Mécanique", "Technologie", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "F1": ["Maths", "PC", "Construction Mécanique", "Analyse de Fabrication", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "F2": ["Maths", "PC", "Électronique", "Technologie Électronique", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "F3": ["Maths", "PC", "Électrotechnique", "Technologie Électrique", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "F4": ["Maths", "PC", "Construction Bâtiment", "Topographie", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "G1": ["Français", "Anglais", "Histoire-Géo", "Économie", "Droit", "Philosophie", "Maths", "Organisation Administrative", "EPS"],
  "G2": ["Maths", "Comptabilité", "Économie", "Droit", "Français", "Anglais", "Philosophie", "Histoire-Géo", "EPS"],
  "H": ["Maths", "PC", "Informatique (Algo/Prog)", "Technologie", "Français", "Philosophie", "Anglais", "Histoire-Géo", "EPS"],
  "BAC Pro Télécom": ["Maths", "PC", "Systèmes Télécoms", "Réseaux", "Anglais", "Français", "Histoire-Géo", "EPS"],
  "BAC Pro Génie Civil": ["Maths", "PC", "Dessin de Bâtiment", "Étude de Prix", "Technologie", "Français", "Histoire-Géo", "EPS"],
  "BAC Pro Maintenance": ["Maths", "PC", "Mécanique Appliquée", "Techno Maintenance", "Français", "Histoire-Géo", "EPS"],
  "BAC Pro Électrotechnique": ["Maths", "PC", "Électrotechnique", "Schéma Électrique", "Technologie", "Français", "Histoire-Géo", "EPS"],
  "BAC Pro Comptabilité": ["Maths", "Comptabilité", "Gestion Financière", "Économie", "Français", "Anglais", "Histoire-Géo", "EPS"]
};

const ALL_SUBJECTS = Array.from(new Set(Object.values(SERIES_SUBJECTS).flat()));

export function AnalysisForm({ onComplete, psychotechResult }: AnalysisFormProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customSeriesName, setCustomSeriesName] = useState("");
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);
  const [pendingOcrSubjects, setPendingOcrSubjects] = useState<Record<string, number>>({});
  const [removedSubjects, setRemovedSubjects] = useState<string[]>([]);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [gradeErrors, setGradeErrors] = useState<Record<string, string>>({});
  const [data, setData] = useState<AnalysisData>({
    firstName: "",
    lastName: "",
    bacSeries: "",
    gpa: 12,
    grades: {},
    email: localStorage.getItem("user_email") || "",
    year: CURRENT_YEAR,
    region: "Centre",
    gender: ""
  });

  const seriesToLookup = data.bacSeries === "Autre" ? customSeriesName : data.bacSeries;
  const currentSeriesSubjects = seriesToLookup ? (SERIES_SUBJECTS[seriesToLookup] || []) : [];
  const dynamicSubjects = [...currentSeriesSubjects, ...customSubjects].filter(s => !removedSubjects.includes(s));

  // Auto-suggest subjects if series is not in static mapping
  useEffect(() => {
    if (!seriesToLookup || seriesToLookup === "" || SERIES_SUBJECTS[seriesToLookup]) return;

    const timer = setTimeout(() => {
      handleSuggestSubjects();
    }, 1500); // Debounce for custom series typing

    return () => clearTimeout(timer);
  }, [data.bacSeries, customSeriesName, seriesToLookup]);

  const handleAddSubject = () => {
    if (!newSubjectName.trim()) return;
    const name = newSubjectName.trim();
    if (dynamicSubjects.includes(name)) {
      setError("Cette matière existe déjà.");
      return;
    }
    // If it was previously removed, un-remove it instead of adding to custom
    if (removedSubjects.includes(name)) {
      setRemovedSubjects(prev => prev.filter(s => s !== name));
    } else {
      setCustomSubjects(prev => [...prev, name]);
    }
    setNewSubjectName("");
    setError(null);
  };

  const handleRemoveSubject = (subject: string) => {
    if (customSubjects.includes(subject)) {
      setCustomSubjects(prev => prev.filter(s => s !== subject));
    } else {
      setRemovedSubjects(prev => [...prev, subject]);
    }
    
    const newGrades = { ...data.grades };
    delete newGrades[subject];
    setData(prev => ({ ...prev, grades: newGrades }));
  };

  const handleGradeChange = (subject: string, value: string) => {
    if (value === "") {
      setData(prev => {
        const newGrades = { ...prev.grades };
        delete newGrades[subject];
        return { ...prev, grades: newGrades };
      });
      setGradeErrors(prev => {
        const next = { ...prev };
        delete next[subject];
        return next;
      });
      return;
    }

    const numValue = parseFloat(value);
    
    setData(prev => ({
      ...prev,
      grades: { ...prev.grades, [subject]: numValue }
    }));

    if (isNaN(numValue) || numValue < 0 || numValue > 20) {
      setGradeErrors(prev => ({ ...prev, [subject]: "Note entre 0 et 20" }));
    } else {
      setGradeErrors(prev => {
        const next = { ...prev };
        delete next[subject];
        return next;
      });
    }
  };

  const handleSuggestSubjects = async () => {
    if (!seriesToLookup) {
      setError("Veuillez d'abord préciser la série.");
      return;
    }

    // If it's already in our static mapping, we don't need the AI
    if (SERIES_SUBJECTS[seriesToLookup]) {
      setCustomSubjects([]); // Clear any previous custom subjects as we now have static ones
      return;
    }

    setSuggesting(true);
    setError(null);
    try {
      const suggested = await suggestSubjects(seriesToLookup);
      if (suggested && suggested.length > 0) {
        // Normalize and filter out duplicates
        const newSubjects = suggested
          .map(s => s.trim())
          .filter(s => s.length > 0 && !dynamicSubjects.includes(s));
          
        if (newSubjects.length > 0) {
          setCustomSubjects(prev => [...prev, ...newSubjects]);
        }
      } else {
        setError("Impossible de suggérer des matières pour cette série. Veuillez les ajouter manuellement.");
      }
    } catch (err) {
      setError("Erreur lors de la suggestion des matières.");
    } finally {
      setSuggesting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        body: formData
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      
      const detectedSeries = result.series || "";
      const isPredefined = BAC_SERIES.includes(detectedSeries);

      const ocrGrades = result.grades || {};
      const knownGrades: Record<string, number> = {};
      const unknownGrades: Record<string, number> = {};

      Object.entries(ocrGrades).forEach(([subject, grade]) => {
        if (ALL_SUBJECTS.includes(subject)) {
          knownGrades[subject] = grade as number;
        } else {
          unknownGrades[subject] = grade as number;
        }
      });

      setData(prev => ({
        ...prev,
        firstName: result.firstName || prev.firstName,
        lastName: result.lastName || prev.lastName,
        bacSeries: isPredefined ? detectedSeries : (detectedSeries ? "Autre" : prev.bacSeries),
        gpa: result.gpa || prev.gpa,
        grades: { ...prev.grades, ...knownGrades }
      }));

      if (Object.keys(unknownGrades).length > 0) {
        setPendingOcrSubjects(unknownGrades);
      }

      if (!isPredefined && detectedSeries) {
        setCustomSeriesName(detectedSeries);
      }

      setStep(3);
    } catch (err: any) {
      setError(err.message || "Désolé, l'analyse automatique de votre relevé a échoué. Veuillez vérifier la qualité de votre document et réessayer, ou saisir vos notes manuellement.");
    } finally {
      setLoading(false);
    }
  };

  const confirmPendingSubject = (subject: string, grade: number) => {
    setCustomSubjects(prev => [...prev, subject]);
    setData(prev => ({
      ...prev,
      grades: { ...prev.grades, [subject]: grade }
    }));
    const newPending = { ...pendingOcrSubjects };
    delete newPending[subject];
    setPendingOcrSubjects(newPending);
  };

  const rejectPendingSubject = (subject: string) => {
    const newPending = { ...pendingOcrSubjects };
    delete newPending[subject];
    setPendingOcrSubjects(newPending);
  };

  const handleSubmit = async () => {
    if (Object.keys(data.grades).length < dynamicSubjects.length) {
      setError(`Veuillez saisir toutes les notes (${Object.keys(data.grades).length}/${dynamicSubjects.length}) avant de lancer l'analyse.`);
      return;
    }
    if (Object.keys(gradeErrors).length > 0) {
      setError("Veuillez corriger les notes invalides (doivent être entre 0 et 20).");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const finalData = {
        ...data,
        bacSeries: data.bacSeries === "Autre" ? customSeriesName : data.bacSeries,
        psychotechResult
      };
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finalData)
      });
      const result = await res.json();
      onComplete(result, { firstName: data.firstName, lastName: data.lastName, email: data.email });
    } catch (err) {
      setError("Une erreur est survenue lors de l'analyse.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Step Indicator */}
      <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-4">
        <div className="flex items-center justify-between max-w-md mx-auto relative">
          {/* Progress Line Background */}
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -translate-y-1/2 z-0"></div>
          
          {/* Active Progress Line */}
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-blue-600 -translate-y-1/2 z-0 transition-all duration-500"
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          ></div>

          {[
            { id: 1, label: "Identification" },
            { id: 2, label: "Infos BAC" },
            { id: 3, label: "Notes Détaillées" }
          ].map((s) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step >= s.id 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-100 scale-110" 
                    : "bg-white text-slate-400 border-2 border-slate-200"
                }`}
              >
                {step > s.id ? <CheckCircle2 size={16} /> : s.id}
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${
                step >= s.id ? "text-blue-600" : "text-slate-400"
              }`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-8">
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">Identification de l'élève</h2>
              <p className="text-slate-500 text-sm">Veuillez renseigner votre identité avant de commencer l'analyse.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Prénom(s)</label>
                <input 
                  type="text" 
                  placeholder="Votre prénom"
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.firstName}
                  onChange={(e) => setData({ ...data, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Nom</label>
                <input 
                  type="text" 
                  placeholder="Votre nom"
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.lastName}
                  onChange={(e) => setData({ ...data, lastName: e.target.value })}
                />
              </div>
            </div>

            <button 
              onClick={() => {
                if (!data.firstName.trim() || !data.lastName.trim()) {
                  setError("Veuillez renseigner votre nom et votre prénom.");
                  return;
                }
                setError(null);
                setStep(2);
              }}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
            >
              Suivant
              <ArrowRight size={18} />
            </button>

            {error && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">Informations du BAC</h2>
              <p className="text-slate-500 text-sm">Détails de votre session de baccalauréat.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Série du BAC</label>
                <select 
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.bacSeries}
                  onChange={(e) => setData({ ...data, bacSeries: e.target.value })}
                >
                  {BAC_SERIES.map(s => (
                    <option key={s} value={s}>
                      {s === "" ? "Choisir une série" : `Série ${s}`}
                    </option>
                  ))}
                </select>
              </div>

              {data.bacSeries === "Autre" && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Nom de votre série</label>
                  <input 
                    type="text" 
                    placeholder="Ex: BAC Pro Agro-Sylvo-Pastoral"
                    className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={customSeriesName}
                    onChange={(e) => setCustomSeriesName(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Moyenne Générale</label>
                <input 
                  type="number" 
                  step="0.01"
                  min="10"
                  max="20"
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.gpa}
                  onChange={(e) => setData({ ...data, gpa: parseFloat(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Année du BAC</label>
                <input 
                  type="number" 
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.year}
                  onChange={(e) => setData({ ...data, year: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Région</label>
                <select 
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.region}
                  onChange={(e) => setData({ ...data, region: e.target.value })}
                >
                  {REGIONS_BF.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Sexe</label>
                <select 
                  className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={data.gender}
                  onChange={(e) => setData({ ...data, gender: e.target.value as any })}
                >
                  <option value="">Non précisé</option>
                  <option value="M">Masculin</option>
                  <option value="F">Féminin</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Email (optionnel, pour sauvegarder vos favoris)</label>
              <input 
                type="email" 
                placeholder="votre@email.com"
                className="w-full p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
              />
            </div>

            <div className="pt-4 flex flex-col gap-4">
              {error && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-3 text-sm">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold mb-1">Attention</p>
                    <p>{error}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <button 
                  onClick={() => setStep(1)}
                  className="flex-1 bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                >
                  Retour
                </button>
                <button 
                  onClick={() => {
                    if (data.email.trim() && !data.email.includes("@")) {
                      setError("Veuillez renseigner un email valide (contenant @) ou laisser vide.");
                      return;
                    }
                    if (!data.bacSeries) {
                      setError("Veuillez choisir votre série de BAC.");
                      return;
                    }
                    setError(null);
                    setStep(3);
                  }}
                  className="flex-[2] flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                >
                  Saisir mes notes manuellement
                  <ArrowRight size={18} />
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400">Ou gagner du temps</span></div>
              </div>

              <label className="w-full flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-200 p-8 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                {loading ? (
                  <Loader2 className="animate-spin text-blue-600" />
                ) : (
                  <>
                    <Upload className="text-slate-400" />
                    <span className="text-sm font-medium text-slate-600">Importer mon relevé (PDF/Image)</span>
                    <span className="text-xs text-slate-400">L'IA remplira vos informations et vos notes</span>
                  </>
                )}
                <input type="file" className="hidden" onChange={handleFileUpload} disabled={loading} />
              </label>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Notes Détaillées</h2>
                  <p className="text-slate-500 text-sm">Saisissez vos notes pour une analyse précise par filière.</p>
                </div>
                <button 
                  onClick={handleSuggestSubjects}
                  disabled={suggesting}
                  className="flex items-center gap-2 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {suggesting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  Suggérer via IA
                </button>
              </div>
            </div>

            {Object.keys(pendingOcrSubjects).length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-sm">
                  <Sparkles size={16} />
                  Matières détectées à confirmer
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(pendingOcrSubjects).map(([subject, grade]) => (
                    <div key={subject} className="flex items-center justify-between bg-white p-2 rounded-lg border border-blue-100 text-sm">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">{subject}</span>
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold">{grade}/20</span>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => rejectPendingSubject(subject)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <X size={16} />
                        </button>
                        <button 
                          onClick={() => confirmPendingSubject(subject, grade)}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {dynamicSubjects.map(subject => (
                <div key={subject} className="space-y-2 relative group">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase">{subject}</label>
                    <button 
                      onClick={() => handleRemoveSubject(subject)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded-full text-red-400 transition-all"
                      title="Supprimer cette matière"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <input 
                    type="number" 
                    step="0.25"
                    min="0"
                    max="20"
                    placeholder="0.00"
                    className={`w-full p-3 rounded-lg border ${gradeErrors[subject] ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'} focus:ring-2 focus:ring-blue-500 outline-none text-center font-bold`}
                    value={data.grades[subject] ?? ""}
                    onChange={(e) => handleGradeChange(subject, e.target.value)}
                  />
                  {gradeErrors[subject] && (
                    <p className="text-[10px] text-red-500 font-bold mt-1 text-center">{gradeErrors[subject]}</p>
                  )}
                </div>
              ))}
              
              {/* Add Custom Subject */}
              <div className="space-y-2 border-2 border-dashed border-slate-100 rounded-lg p-2 flex flex-col justify-center">
                <input 
                  type="text"
                  placeholder="Autre matière..."
                  className="w-full p-2 text-xs border-b border-slate-200 outline-none focus:border-blue-500 mb-2"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSubject()}
                />
                <button 
                  onClick={handleAddSubject}
                  className="text-[10px] uppercase font-bold text-blue-600 hover:text-blue-700"
                >
                  + Ajouter
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            <div className="pt-6 flex gap-4">
              <button 
                onClick={() => setStep(2)}
                className="flex-1 bg-slate-100 text-slate-700 py-4 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Retour
              </button>
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="flex-[2] flex items-center justify-center gap-2 bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
                {loading ? "Analyse en cours..." : "Lancer l'Analyse"}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
