import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Heart, ChevronLeft, GraduationCap, MapPin, ArrowRight, Info, BookOpen } from "lucide-react";
import { University, Program } from "../types";

interface FavoritesViewProps {
  email: string;
  onSelectUniversity: (id: number) => void;
  onSelectProgram: (programId: number, universityId: number) => void;
  onBack: () => void;
}

export function FavoritesView({ email, onSelectUniversity, onSelectProgram, onBack }: FavoritesViewProps) {
  const [favoriteUniversities, setFavoriteUniversities] = useState<University[]>([]);
  const [favoritePrograms, setFavoritePrograms] = useState<(Program & { university_id: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/favorites?email=${encodeURIComponent(email)}`)
      .then(res => res.json())
      .then(data => {
        setFavoriteUniversities(data.universities);
        setFavoritePrograms(data.programs);
        setLoading(false);
      });
  }, [email]);

  const removeFavorite = async (id: number, type: 'university' | 'program') => {
    try {
      const res = await fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, itemId: id, itemType: type })
      });
      if (res.ok) {
        if (type === 'university') {
          setFavoriteUniversities(prev => prev.filter(u => u.id !== id));
        } else {
          setFavoritePrograms(prev => prev.filter(p => p.id !== id));
        }
      }
    } catch (err) {
      console.error("Error removing favorite:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <ChevronLeft />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Mes Favoris</h1>
            <p className="text-slate-500 text-sm">
              {email.startsWith("guest_") 
                ? "Liste des éléments que vous avez sauvegardés localement" 
                : `Liste des éléments sauvegardés pour ${email}`}
            </p>
          </div>
        </div>
      </div>

      {favoriteUniversities.length === 0 && favoritePrograms.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="text-slate-300" size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Aucun favori pour le moment</h3>
          <p className="text-slate-500 max-w-md mx-auto mt-2">
            Explorez les universités et les filières, puis cliquez sur le cœur pour les sauvegarder.
          </p>
          <button 
            onClick={onBack}
            className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors"
          >
            Découvrir les universités
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {favoriteUniversities.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <GraduationCap className="text-blue-600" />
                Universités ({favoriteUniversities.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {favoriteUniversities.map((u) => (
                  <motion.div
                    key={`univ-${u.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group relative"
                  >
                    <button 
                      onClick={() => removeFavorite(u.id, 'university')}
                      className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm text-red-500 hover:bg-red-50 transition-colors z-10"
                    >
                      <Heart fill="currentColor" size={20} />
                    </button>

                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="bg-slate-50 p-3 rounded-xl group-hover:bg-blue-50 transition-colors">
                          <GraduationCap className="text-blue-600" size={24} />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{u.name} ({u.acronym})</h3>
                          <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
                            <MapPin size={14} />
                            {u.location}
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-500 text-sm line-clamp-2 mb-6">{u.description}</p>
                      <div className="flex items-center justify-end pt-4 border-t border-slate-50">
                        <button 
                          onClick={() => onSelectUniversity(u.id)}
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
            </section>
          )}

          {favoritePrograms.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <BookOpen className="text-blue-600" />
                Filières ({favoritePrograms.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {favoritePrograms.map((p) => (
                  <motion.div
                    key={`prog-${p.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group relative"
                  >
                    <button 
                      onClick={() => removeFavorite(p.id, 'program')}
                      className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm text-red-500 hover:bg-red-50 transition-colors z-10"
                    >
                      <Heart fill="currentColor" size={20} />
                    </button>

                    <div className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="bg-slate-50 p-3 rounded-xl group-hover:bg-blue-50 transition-colors">
                          <BookOpen className="text-blue-600" size={24} />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
                          <div className="flex items-center gap-2 text-slate-400 text-sm mt-1">
                            <GraduationCap size={14} />
                            {p.university}
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-500 text-sm line-clamp-2 mb-6">{p.description}</p>
                      <div className="flex items-center justify-end pt-4 border-t border-slate-50">
                        <button 
                          onClick={() => onSelectProgram(p.id, p.university_id)}
                          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
                        >
                          Détails filière
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex items-start gap-4">
        <div className="bg-blue-600 p-2 rounded-lg text-white mt-1">
          <Info size={20} />
        </div>
        <div>
          <h4 className="font-bold text-blue-900 mb-1">Comment ça marche ?</h4>
          <p className="text-sm text-blue-700 leading-relaxed">
            Vos favoris sont liés à votre adresse email. Vous pouvez y accéder depuis n'importe quel appareil en utilisant le même email lors de votre analyse ou en vous connectant.
          </p>
        </div>
      </div>
    </div>
  );
}
