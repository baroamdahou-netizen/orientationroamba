import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Brain, ArrowRight, CheckCircle2, Lightbulb, Users, Settings, Microscope } from "lucide-react";
import { PsychotechResult } from "../types";

interface Question {
  id: number;
  text: string;
  category: keyof PsychotechResult;
}

const QUESTIONS: Question[] = [
  { id: 1, text: "J'aime résoudre des problèmes logiques et mathématiques.", category: "analytical" },
  { id: 2, text: "Je suis à l'aise pour imaginer de nouvelles solutions créatives.", category: "creative" },
  { id: 3, text: "J'aime aider les autres et travailler en équipe.", category: "social" },
  { id: 4, text: "Je suis fasciné par le fonctionnement des machines et des outils.", category: "technical" },
  { id: 5, text: "Je préfère analyser des données avant de prendre une décision.", category: "analytical" },
  { id: 6, text: "J'aime m'exprimer à travers l'art, le design ou l'écriture.", category: "creative" },
  { id: 7, text: "Je me sens utile quand je conseille ou j'enseigne à quelqu'un.", category: "social" },
  { id: 8, text: "J'aime démonter et réparer des objets électroniques.", category: "technical" },
];

export function PsychotechTest({ onComplete }: { onComplete: (result: PsychotechResult) => void }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const handleAnswer = (value: number) => {
    setAnswers(prev => ({ ...prev, [QUESTIONS[currentQuestion].id]: value }));
    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = () => {
    const result: PsychotechResult = { analytical: 0, creative: 0, social: 0, technical: 0 };
    QUESTIONS.forEach(q => {
      result[q.category] += answers[q.id] || 0;
    });
    
    // Normalize to 0-100
    const maxPerCat = (QUESTIONS.length / 4) * 5;
    result.analytical = Math.round((result.analytical / maxPerCat) * 100);
    result.creative = Math.round((result.creative / maxPerCat) * 100);
    result.social = Math.round((result.social / maxPerCat) * 100);
    result.technical = Math.round((result.technical / maxPerCat) * 100);

    setFinished(true);
    onComplete(result);
  };

  if (finished) return null;

  const progress = ((currentQuestion + 1) / QUESTIONS.length) * 100;

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-w-2xl mx-auto">
      <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/20 p-2 rounded-lg">
            <Brain className="text-blue-400" size={24} />
          </div>
          <div>
            <h3 className="font-bold">Test Psychotechnique</h3>
            <p className="text-xs text-slate-400">Identifiez votre profil dominant</p>
          </div>
        </div>
        <div className="text-sm font-mono text-blue-400">
          {currentQuestion + 1} / {QUESTIONS.length}
        </div>
      </div>

      <div className="h-1 bg-slate-100">
        <motion.div 
          className="h-full bg-blue-600"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      <div className="p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <h2 className="text-2xl font-medium text-slate-800 leading-tight">
              {QUESTIONS[currentQuestion].text}
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {[
                { label: "Pas du tout d'accord", value: 1 },
                { label: "Plutôt pas d'accord", value: 2 },
                { label: "Neutre", value: 3 },
                { label: "Plutôt d'accord", value: 4 },
                { label: "Tout à fait d'accord", value: 5 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleAnswer(opt.value)}
                  className="w-full p-4 text-left rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all group flex items-center justify-between"
                >
                  <span className="text-slate-600 group-hover:text-blue-700 font-medium">{opt.label}</span>
                  <ArrowRight size={16} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
