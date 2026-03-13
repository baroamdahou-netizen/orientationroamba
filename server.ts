import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "orientation-faso-secret-key";

// Database Setup
const db = new Database("orientation.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    university TEXT NOT NULL,
    description TEXT,
    series_compatible TEXT, -- JSON array: ["C", "D", "E"]
    key_subjects TEXT,      -- JSON object: {"Maths": 0.5, "PC": 0.3, "GPA": 0.2}
    difficulty TEXT,
    career_paths TEXT,
    success_rate REAL,
    trait TEXT
  );

  CREATE TABLE IF NOT EXISTS analysis_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT,
    last_name TEXT,
    user_email TEXT,
    bac_series TEXT,
    gpa REAL,
    year INTEGER,
    region TEXT,
    gender TEXT,
    grades TEXT,            -- JSON object
    recommendations TEXT,   -- JSON array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS universities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    acronym TEXT,
    description TEXT,
    location TEXT,
    faculties TEXT, -- JSON array
    admission_requirements TEXT, -- JSON array
    website TEXT,
    logo_url TEXT
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT NOT NULL,
    item_id INTEGER NOT NULL,
    item_type TEXT NOT NULL, -- 'university' or 'program'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_email, item_id, item_type)
  );
`);

// Migration for favorites table if it's the old schema
try {
  db.prepare("SELECT item_type FROM favorites LIMIT 1").get();
} catch (e) {
  console.log("Migrating favorites table...");
  db.exec(`
    DROP TABLE IF EXISTS favorites;
    CREATE TABLE favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT NOT NULL,
      item_id INTEGER NOT NULL,
      item_type TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_email, item_id, item_type)
    );
  `);
}

// Seed initial data if empty
const programCount = db.prepare("SELECT COUNT(*) as count FROM programs").get() as { count: number };
if (programCount.count === 0) {
  const seedPrograms = [
    // --- UNIVERSITÉ JOSEPH KI-ZERBO (UJKZ) ---
    {
      name: "Médecine (UFR/SDS)",
      university: "Université Joseph Ki-Zerbo",
      description: "Formation d'excellence pour les futurs médecins. Très sélectif.",
      series_compatible: JSON.stringify(["C", "D"]),
      key_subjects: JSON.stringify({ "SVT": 0.4, "PC": 0.3, "Maths": 0.2, "GPA": 0.1 }),
      difficulty: "Élevé",
      career_paths: "Médecin, Spécialiste, Chercheur",
      success_rate: 65,
      trait: "social"
    },
    {
      name: "Pharmacie (UFR/SDS)",
      university: "Université Joseph Ki-Zerbo",
      description: "Sciences pharmaceutiques et biologie médicale.",
      series_compatible: JSON.stringify(["C", "D"]),
      key_subjects: JSON.stringify({ "PC": 0.4, "SVT": 0.3, "Maths": 0.2, "GPA": 0.1 }),
      difficulty: "Élevé",
      career_paths: "Pharmacien, Industrie pharmaceutique",
      success_rate: 68,
      trait: "analytical"
    },
    {
      name: "Mathématiques et Informatique (UFR/SEA)",
      university: "Université Joseph Ki-Zerbo",
      description: "Licence en informatique fondamentale et mathématiques appliquées.",
      series_compatible: JSON.stringify(["C", "D", "E", "H"]),
      key_subjects: JSON.stringify({ "Maths": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Développeur, Analyste, Data Scientist",
      success_rate: 72,
      trait: "technical"
    },
    {
      name: "Droit (UFR/SJP)",
      university: "Université Joseph Ki-Zerbo",
      description: "Sciences juridiques et politiques.",
      series_compatible: JSON.stringify(["A1", "A2", "A3", "A4", "C", "D", "G1"]),
      key_subjects: JSON.stringify({ "Français": 0.4, "Philosophie": 0.3, "Histoire-Géo": 0.2, "GPA": 0.1 }),
      difficulty: "Moyen",
      career_paths: "Avocat, Magistrat, Juriste",
      success_rate: 75,
      trait: "social"
    },

    // --- UNIVERSITÉ THOMAS SANKARA (UTS) ---
    {
      name: "Sciences Économiques et de Gestion (UFR/SEG)",
      university: "Université Thomas Sankara",
      description: "Analyse économique, comptabilité et gestion des entreprises.",
      series_compatible: JSON.stringify(["A1", "A2", "A3", "A4", "C", "D", "G2", "BAC Pro Comptabilité"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "Économie": 0.3, "Français": 0.2, "GPA": 0.1 }),
      difficulty: "Moyen",
      career_paths: "Économiste, Gestionnaire, Banquier",
      success_rate: 62
    },
    {
      name: "Sciences de la Santé (UFR/SDS)",
      university: "Université Thomas Sankara",
      description: "Médecine et formations paramédicales.",
      series_compatible: JSON.stringify(["C", "D"]),
      key_subjects: JSON.stringify({ "SVT": 0.4, "PC": 0.3, "Maths": 0.2, "GPA": 0.1 }),
      difficulty: "Élevé",
      career_paths: "Médecin, Infirmier d'État",
      success_rate: 60
    },

    // --- UNIVERSITÉ NAZI BONI (UNB) ---
    {
      name: "Agronomie (IDR)",
      university: "Université Nazi Boni",
      description: "Institut de Développement Rural. Production végétale et animale.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.2, "Maths": 0.2, "GPA": 0.1 }),
      difficulty: "Moyen",
      career_paths: "Ingénieur agronome, Entrepreneur agricole",
      success_rate: 80,
      trait: "technical"
    },
    {
      name: "Génie Électrique et Informatique Industrielle (ESI)",
      university: "Université Nazi Boni",
      description: "École Supérieure d'Informatique. Systèmes embarqués.",
      series_compatible: JSON.stringify(["C", "E", "F2", "F3", "H"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.3, "Technologie": 0.2, "GPA": 0.1 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur électronicien, Automaticien",
      success_rate: 75,
      trait: "technical"
    },

    // --- UNIVERSITÉ NORBERT ZONGO (UNZ) ---
    {
      name: "Lettres et Sciences Humaines (UFR/LSH)",
      university: "Université Norbert Zongo",
      description: "Lettres modernes, Anglais, Histoire et Géographie.",
      series_compatible: JSON.stringify(["A1", "A2", "A3", "A4"]),
      key_subjects: JSON.stringify({ "Français": 0.4, "Anglais": 0.3, "Histoire-Géo": 0.2, "GPA": 0.1 }),
      difficulty: "Facile",
      career_paths: "Enseignant, Journaliste, Écrivain",
      success_rate: 85,
      trait: "creative"
    },

    // --- UNIVERSITÉ VIRTUELLE DU BURKINA FASO (UVBF) ---
    {
      name: "Développement d'Applications Web et Mobile",
      university: "Université Virtuelle du Burkina Faso",
      description: "Formation à distance aux métiers du numérique.",
      series_compatible: JSON.stringify(["A1", "A2", "A3", "A4", "C", "D", "E", "F1", "F2", "F3", "F4", "G1", "G2", "H"]),
      key_subjects: JSON.stringify({ "Maths": 0.3, "Anglais": 0.3, "GPA": 0.4 }),
      difficulty: "Moyen",
      career_paths: "Développeur Fullstack, Webmaster",
      success_rate: 70
    },

    // --- UNIVERSITÉ DE FADA N'GOURMA (UFDG) ---
    {
      name: "Génie Minier",
      university: "Université Nazi Boni",
      description: "Exploitation minière et géologie.",
      series_compatible: JSON.stringify(["C", "D", "E"]),
      key_subjects: JSON.stringify({ "PC": 0.4, "Maths": 0.3, "SVT": 0.2, "GPA": 0.1 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur des mines, Géologue",
      success_rate: 78
    },

    // --- UNIVERSITÉ DE DÉDOUGOU (UDDG) ---
    {
      name: "Sciences de l'Environnement",
      university: "Université Norbert Zongo",
      description: "Gestion des ressources naturelles et écologie.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Expert environnement, Consultant",
      success_rate: 82
    },

    // --- INSTITUTS ET ÉCOLES SPÉCIALISÉES ---
    {
      name: "Management des Entreprises (IUT)",
      university: "Université Nazi Boni",
      description: "Gestion commerciale et administrative.",
      series_compatible: JSON.stringify(["G1", "G2", "A4", "D"]),
      key_subjects: JSON.stringify({ "Économie": 0.3, "Maths": 0.3, "Français": 0.3, "GPA": 0.1 }),
      difficulty: "Moyen",
      career_paths: "Gestionnaire, Comptable",
      success_rate: 88
    },
    // --- NOUVELLES FILIÈRES DE L'IMAGE ---
    {
      name: "Agriculture",
      university: "Institut Supérieur de Technologies",
      description: "Formation pratique en techniques agricoles modernes.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.2, "Maths": 0.2, "GPA": 0.1 }),
      difficulty: "Moyen",
      career_paths: "Technicien agricole, Chef d'exploitation",
      success_rate: 85,
      trait: "technical"
    },
    {
      name: "Agroalimentaire",
      university: "Institut Supérieur de Technologies",
      description: "Transformation et conservation des produits alimentaires.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "PC": 0.4, "SVT": 0.4, "Maths": 0.1, "GPA": 0.1 }),
      difficulty: "Moyen",
      career_paths: "Responsable qualité, Technicien de production",
      success_rate: 82,
      trait: "analytical"
    },
    {
      name: "Agrobusiness et Développement Durable",
      university: "Institut Africain de Management",
      description: "Gestion commerciale appliquée au secteur agricole.",
      series_compatible: JSON.stringify(["D", "C", "G2"]),
      key_subjects: JSON.stringify({ "Maths": 0.3, "Économie": 0.4, "GPA": 0.3 }),
      difficulty: "Moyen",
      career_paths: "Manager agricole, Consultant",
      success_rate: 78,
      trait: "social"
    },
    {
      name: "Agronomie",
      university: "Université Saint Thomas d'Aquin",
      description: "Sciences agronomiques et technologies du vivant.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur agronome",
      success_rate: 75,
      trait: "analytical"
    },
    {
      name: "Agronomie",
      university: "Université Aube Nouvelle Ouaga",
      description: "Formation en agronomie générale.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Conseiller agricole",
      success_rate: 80,
      trait: "technical"
    },
    {
      name: "Art Cinématographique et de l'Audiovisuel",
      university: "Université Aube Nouvelle Ouaga",
      description: "Métiers de l'image, du son et de la réalisation.",
      series_compatible: JSON.stringify(["A", "D", "C"]),
      key_subjects: JSON.stringify({ "Français": 0.4, "Anglais": 0.3, "GPA": 0.3 }),
      difficulty: "Moyen",
      career_paths: "Réalisateur, Monteur, Cadreur",
      success_rate: 70,
      trait: "creative"
    },
    {
      name: "BTS-Électrotechnique",
      university: "Institut Supérieur de Génie Électrique",
      description: "Maintenance et installation des systèmes électriques.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Électrotechnicien",
      success_rate: 88,
      trait: "technical"
    },
    {
      name: "Bureautique Secrétariat",
      university: "Institut Supérieur de la Communication",
      description: "Gestion administrative et outils de bureau.",
      series_compatible: JSON.stringify(["G1", "A"]),
      key_subjects: JSON.stringify({ "Français": 0.5, "Anglais": 0.3, "GPA": 0.2 }),
      difficulty: "Facile",
      career_paths: "Secrétaire de direction",
      success_rate: 92,
      trait: "social"
    },
    {
      name: "Bâtiment et Travaux Publiques",
      university: "Université Aube Nouvelle Ouaga",
      description: "Conception et suivi de chantiers de construction.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Conducteur de travaux",
      success_rate: 75,
      trait: "technical"
    },
    {
      name: "Coupe Couture",
      university: "Université Norbert Zongo",
      description: "Design de mode et confection de vêtements.",
      series_compatible: JSON.stringify(["A", "G1", "D"]),
      key_subjects: JSON.stringify({ "Français": 0.3, "GPA": 0.7 }),
      difficulty: "Moyen",
      career_paths: "Styliste, Modéliste",
      success_rate: 90,
      trait: "creative"
    },
    {
      name: "Design d'Espace",
      university: "Institut Supérieur de Technologies",
      description: "Architecture d'intérieur et aménagement.",
      series_compatible: JSON.stringify(["A", "F4", "D"]),
      key_subjects: JSON.stringify({ "Français": 0.3, "Maths": 0.3, "GPA": 0.4 }),
      difficulty: "Moyen",
      career_paths: "Architecte d'intérieur",
      success_rate: 82,
      trait: "creative"
    },
    {
      name: "Électricité Industrielle",
      university: "Université Aube Nouvelle Ouaga",
      description: "Maintenance des équipements électriques industriels.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Électricien industriel",
      success_rate: 85,
      trait: "technical"
    },
    {
      name: "Électromécanique",
      university: "Burkina Institute of Technology",
      description: "Maintenance des systèmes mécaniques et électriques.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Électromécanicien",
      success_rate: 78,
      trait: "technical"
    },
    {
      name: "Élevage",
      university: "Université Nazi Boni",
      description: "Production animale et gestion des élevages.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.2, "GPA": 0.3 }),
      difficulty: "Moyen",
      career_paths: "Technicien en élevage",
      success_rate: 82,
      trait: "technical"
    },
    {
      name: "Finance Comptabilité",
      university: "Institut Africain de Management",
      description: "Gestion financière et comptable des organisations.",
      series_compatible: JSON.stringify(["G2", "D", "C", "A"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "Économie": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Comptable, Auditeur",
      success_rate: 75,
      trait: "analytical"
    },
    {
      name: "Génie Civil",
      university: "Institut Supérieur de Génie Électrique",
      description: "Conception et réalisation d'ouvrages de bâtiment et travaux publics.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur en génie civil",
      success_rate: 72,
      trait: "technical"
    },
    {
      name: "Génie Électrique et Informatique Industrielle",
      university: "Institut Supérieur de Génie Électrique",
      description: "Systèmes automatisés et informatique de production.",
      series_compatible: JSON.stringify(["F2", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Automaticien, Informaticien industriel",
      success_rate: 70,
      trait: "technical"
    },
    {
      name: "Génie Électrique (Électronique et Automatisme)",
      university: "Institut Supérieur de Technologies",
      description: "Spécialisation en électronique de puissance et automatismes.",
      series_compatible: JSON.stringify(["F2", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur électronicien",
      success_rate: 74,
      trait: "technical"
    },
    {
      name: "Génie Énergétique (Énergies Renouvelables)",
      university: "Institut Supérieur de Technologies",
      description: "Solaire, éolien et efficacité énergétique.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Expert en énergies renouvelables",
      success_rate: 80,
      trait: "technical"
    },
    {
      name: "Génie Maintenance Productique",
      university: "Institut Supérieur de Technologies",
      description: "Maintenance industrielle et gestion de la production.",
      series_compatible: JSON.stringify(["F1", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Responsable maintenance",
      success_rate: 85,
      trait: "technical"
    },
    {
      name: "Gestion Financière et Bancaire",
      university: "Université Thomas Sankara",
      description: "Métiers de la banque et de la finance de marché.",
      series_compatible: JSON.stringify(["G2", "D", "C", "A"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "Économie": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Conseiller bancaire, Analyste financier",
      success_rate: 78,
      trait: "analytical"
    },
    {
      name: "Génie Civil",
      university: "Institut Supérieur de Technologies",
      description: "Formation polytechnique en construction et infrastructures.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur BTP",
      success_rate: 75,
      trait: "technical"
    },
    {
      name: "Génie Civil",
      university: "Université Joseph Ki-Zerbo",
      description: "Formation d'excellence en infrastructures et aménagement.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur Civil",
      success_rate: 80,
      trait: "technical"
    },
    {
      name: "Génie Civil Option Topographie",
      university: "Institut Supérieur de Technologies",
      description: "Spécialisation en levés topographiques et cartographie.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Géomètre-Topographe",
      success_rate: 85,
      trait: "technical"
    },
    {
      name: "Génie Électrique (Électronique et Informatique Industrielle)",
      university: "Burkina Institute of Technology",
      description: "Systèmes embarqués et informatique de commande.",
      series_compatible: JSON.stringify(["F2", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur en informatique industrielle",
      success_rate: 72,
      trait: "technical"
    },
    {
      name: "Génie Électrique (Énergies Renouvelables)",
      university: "Burkina Institute of Technology",
      description: "Focus sur le solaire photovoltaïque et l'efficacité énergétique en milieu rural.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Technicien supérieur en énergie solaire",
      success_rate: 88,
      trait: "technical"
    },
    {
      name: "Génie Industriel (Maintenance Industrielle)",
      university: "Burkina Institute of Technology",
      description: "Gestion de la maintenance et optimisation des processus industriels.",
      series_compatible: JSON.stringify(["F1", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Responsable maintenance",
      success_rate: 76,
      trait: "technical"
    },
    {
      name: "Génie Mécanique",
      university: "Université Joseph Ki-Zerbo",
      description: "Conception mécanique et fabrication assistée par ordinateur.",
      series_compatible: JSON.stringify(["F1", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur mécanicien",
      success_rate: 74,
      trait: "technical"
    },
    {
      name: "Formulation et Management de la Qualité des Aliments",
      university: "Université Aube Nouvelle Ouaga",
      description: "Industrie agroalimentaire et contrôle qualité.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Responsable qualité agroalimentaire",
      success_rate: 82,
      trait: "technical"
    },
    {
      name: "Génie Civil option : Bâtiments et Travaux Publics",
      university: "Institut Supérieur de Technologies",
      description: "Formation spécialisée dans la construction de bâtiments et d'ouvrages publics.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur BTP, Chef de chantier",
      success_rate: 78,
      trait: "technical"
    },
    {
      name: "Génie civil, options Géomètre-Topographe",
      university: "Institut Supérieur de Technologies",
      description: "Expertise en mesures topographiques et foncières.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Géomètre expert, Topographe",
      success_rate: 82,
      trait: "technical"
    },
    {
      name: "GÉNIE CIVIL, OPTION BÂTIMENT ET TRAVAUX PUBLICS",
      university: "Institut Africain de Management",
      description: "Formation technique en génie civil et aménagement.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur civil",
      success_rate: 75,
      trait: "technical"
    },
    {
      name: "Electronique, Électrotechnique et Automatisme",
      university: "Université Aube Nouvelle Ouaga",
      description: "Systèmes électriques et automatisation industrielle.",
      series_compatible: JSON.stringify(["F2", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur EEA",
      success_rate: 74,
      trait: "technical"
    },
    {
      name: "Electronique/Electrotechnique/Automatisme",
      university: "Université Aube Nouvelle Ouaga",
      description: "Formation polyvalente en électronique et électrotechnique.",
      series_compatible: JSON.stringify(["F2", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur en automatismes",
      success_rate: 76,
      trait: "technical"
    },
    {
      name: "Electronique et Informatique Industrielle",
      university: "Institut Supérieur de Technologies",
      description: "Conception de systèmes électroniques et programmation industrielle.",
      series_compatible: JSON.stringify(["F2", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur en systèmes embarqués",
      success_rate: 72,
      trait: "technical"
    },
    {
      name: "Electrotechnique",
      university: "Institut Supérieur de Technologies",
      description: "Étude des applications de l'électricité et de l'énergie.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Électrotechnicien",
      success_rate: 85,
      trait: "technical"
    },
    {
      name: "Génie Civil : BTP et Aménagement",
      university: "Institut Supérieur de Technologies",
      description: "Construction et planification urbaine.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur BTP",
      success_rate: 78,
      trait: "technical"
    },
    {
      name: "Génie Civil BTP",
      university: "Institut Supérieur de Technologies",
      description: "Formation pratique aux métiers du bâtiment.",
      series_compatible: JSON.stringify(["F4", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Conducteur de travaux",
      success_rate: 80,
      trait: "technical"
    },
    {
      name: "Génie Mécanique Spécialité Mécanisation Agricole et Minière",
      university: "Burkina Institute of Technology",
      description: "Conception et maintenance d'équipements pour l'agriculture et les mines.",
      series_compatible: JSON.stringify(["F1", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur mécanicien spécialisé",
      success_rate: 75,
      trait: "technical"
    },
    {
      name: "Informatique de Gestion",
      university: "Institut Africain de Management",
      description: "Systèmes d'information appliqués à la gestion d'entreprise.",
      series_compatible: JSON.stringify(["G2", "D", "C", "A"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "Informatique": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Analyste programmeur, Gestionnaire de base de données",
      success_rate: 82,
      trait: "analytical"
    },
    {
      name: "Informatique Spécialité Informatique et Entrepreneuriat",
      university: "Burkina Institute of Technology",
      description: "Formation technique en informatique couplée à des compétences en création d'entreprise.",
      series_compatible: JSON.stringify(["C", "D", "E", "H"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "Anglais": 0.3, "GPA": 0.3 }),
      difficulty: "Élevé",
      career_paths: "Entrepreneur tech, Développeur",
      success_rate: 70,
      trait: "technical"
    },
    {
      name: "Informatique, Pré-spécialisation Web-Développeur",
      university: "Institut Supérieur de la Communication",
      description: "Focus sur le développement web moderne et les technologies front-end/back-end.",
      series_compatible: JSON.stringify(["A", "D", "C", "G"]),
      key_subjects: JSON.stringify({ "Français": 0.3, "Anglais": 0.3, "GPA": 0.4 }),
      difficulty: "Moyen",
      career_paths: "Développeur Web",
      success_rate: 85,
      trait: "creative"
    },
    {
      name: "Licence-Ingénieur des Travaux en Systèmes Électriques",
      university: "Institut Supérieur de Génie Électrique",
      description: "Formation de haut niveau pour la gestion des réseaux et systèmes électriques.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur de travaux électriques",
      success_rate: 78,
      trait: "technical"
    },
    {
      name: "Licence-Réseaux Systèmes Télécommunications",
      university: "Institut Supérieur de Génie Électrique",
      description: "Spécialisation dans les infrastructures de télécommunications et réseaux mobiles.",
      series_compatible: JSON.stringify(["F2", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur télécoms",
      success_rate: 75,
      trait: "technical"
    },
    {
      name: "Maintenance Industrielle",
      university: "Institut Supérieur de Génie Électrique",
      description: "Maintenance préventive et curative des équipements industriels.",
      series_compatible: JSON.stringify(["F1", "F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Technicien de maintenance",
      success_rate: 88,
      trait: "technical"
    },
    {
      name: "Marketing et Communication",
      university: "Institut Supérieur de la Communication",
      description: "Stratégies de communication d'entreprise et marketing opérationnel.",
      series_compatible: JSON.stringify(["A", "G2", "D"]),
      key_subjects: JSON.stringify({ "Français": 0.4, "Anglais": 0.3, "GPA": 0.3 }),
      difficulty: "Moyen",
      career_paths: "Chargé de communication, Marketeur",
      success_rate: 80,
      trait: "creative"
    },
    {
      name: "Marketing et Gestion Commerciale",
      university: "Institut Africain de Management",
      description: "Formation aux techniques de vente et à la gestion de la relation client.",
      series_compatible: JSON.stringify(["A", "G2", "D"]),
      key_subjects: JSON.stringify({ "Français": 0.4, "Maths": 0.3, "GPA": 0.3 }),
      difficulty: "Moyen",
      career_paths: "Commercial, Responsable de zone",
      success_rate: 82,
      trait: "social"
    },
    {
      name: "Mines et Carrières",
      university: "Institut Supérieur de Technologies",
      description: "Exploitation minière et gestion des carrières de matériaux.",
      series_compatible: JSON.stringify(["C", "D", "E"]),
      key_subjects: JSON.stringify({ "PC": 0.4, "Maths": 0.3, "GPA": 0.3 }),
      difficulty: "Élevé",
      career_paths: "Ingénieur des mines",
      success_rate: 72,
      trait: "technical"
    },
    {
      name: "Nutrition Humaine et Diététique",
      university: "Institut Supérieur de Technologies",
      description: "Sciences de la nutrition, équilibre alimentaire et santé publique.",
      series_compatible: JSON.stringify(["D", "C"]),
      key_subjects: JSON.stringify({ "SVT": 0.5, "PC": 0.3, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Diététicien, Nutritionniste",
      success_rate: 85,
      trait: "analytical"
    },
    {
      name: "Réseaux et Télécommunications",
      university: "Burkina Institute of Technology",
      description: "Administration des réseaux informatiques et systèmes de communication.",
      series_compatible: JSON.stringify(["F2", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Élevé",
      career_paths: "Administrateur réseaux",
      success_rate: 74,
      trait: "technical"
    },
    {
      name: "Technique Comptable et Financière",
      university: "Institut Africain de Management",
      description: "Maîtrise des outils comptables et de la gestion financière.",
      series_compatible: JSON.stringify(["G2", "D", "C", "A"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "Économie": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Comptable, Auditeur junior",
      success_rate: 78,
      trait: "analytical"
    },
    {
      name: "Électricité Industrielle",
      university: "Institut Supérieur de Génie Électrique",
      description: "Installation et maintenance des réseaux électriques en milieu industriel.",
      series_compatible: JSON.stringify(["F3", "E", "C", "D"]),
      key_subjects: JSON.stringify({ "Maths": 0.4, "PC": 0.4, "GPA": 0.2 }),
      difficulty: "Moyen",
      career_paths: "Électricien industriel",
      success_rate: 90,
      trait: "technical"
    }
  ];

  const insert = db.prepare(`
    INSERT INTO programs (name, university, description, series_compatible, key_subjects, difficulty, career_paths, success_rate, trait)
    VALUES (@name, @university, @description, @series_compatible, @key_subjects, @difficulty, @career_paths, @success_rate, @trait)
  `);

  for (const p of seedPrograms) {
    insert.run(p);
  }
}

// Seed universities if empty
const universityCount = db.prepare("SELECT COUNT(*) as count FROM universities").get() as { count: number };
if (universityCount.count === 0) {
  const seedUniversities = [
    {
      name: "Université Joseph Ki-Zerbo",
      acronym: "UJKZ",
      description: "La plus ancienne et la plus grande université du Burkina Faso, située à Ouagadougou.",
      location: "Ouagadougou",
      faculties: JSON.stringify(["UFR/SDS (Santé)", "UFR/SEA (Sciences Exactes et Appliquées)", "UFR/SJP (Sciences Juridiques et Politiques)", "UFR/LAC (Lettres, Arts et Communication)"]),
      admission_requirements: JSON.stringify(["Baccalauréat série C, D, A, G selon la filière", "Dépôt de dossier sur Campus Faso", "Sélection sur titre ou concours"]),
      website: "https://www.ujkz.bf",
      logo_url: "https://picsum.photos/seed/ujkz/200/200"
    },
    {
      name: "Université Thomas Sankara",
      acronym: "UTS",
      description: "Université spécialisée en économie, gestion et sciences juridiques, située à la sortie est de Ouagadougou.",
      location: "Ouagadougou (Gonsé)",
      faculties: JSON.stringify(["UFR/SEG (Sciences Économiques et de Gestion)", "UFR/SJP (Sciences Juridiques et Politiques)", "IUFIC (Institut Universitaire de Formation Initiale et Continue)"]),
      admission_requirements: JSON.stringify(["Baccalauréat série G2, C, D, A", "Moyenne minimale de 10/20", "Inscription via Campus Faso"]),
      website: "https://www.uts.bf",
      logo_url: "https://picsum.photos/seed/uts/200/200"
    },
    {
      name: "Université Nazi Boni",
      acronym: "UNB",
      description: "Deuxième plus grande université du pays, située à Bobo-Dioulasso, pôle d'excellence en agronomie et informatique.",
      location: "Bobo-Dioulasso",
      faculties: JSON.stringify(["IDR (Institut de Développement Rural)", "ESI (École Supérieure d'Informatique)", "IUT (Institut Universitaire de Technologie)", "UFR/SDS (Santé)"]),
      admission_requirements: JSON.stringify(["Baccalauréat scientifique ou technique", "Concours pour certaines écoles (ESI, IDR)", "Dossier Campus Faso"]),
      website: "https://www.unb.bf",
      logo_url: "https://picsum.photos/seed/unb/200/200"
    },
    {
      name: "Université Norbert Zongo",
      acronym: "UNZ",
      description: "Université située à Koudougou, reconnue pour ses formations en lettres et sciences humaines.",
      location: "Koudougou",
      faculties: JSON.stringify(["UFR/LSH (Lettres et Sciences Humaines)", "UFR/SEG (Sciences Économiques et de Gestion)", "UFR/ST (Sciences et Technologies)"]),
      admission_requirements: JSON.stringify(["Baccalauréat toutes séries", "Sélection sur dossier"]),
      website: "https://www.unz.bf",
      logo_url: "https://picsum.photos/seed/unz/200/200"
    },
    {
      name: "Université Virtuelle du Burkina Faso",
      acronym: "UVBF",
      description: "Université publique spécialisée dans l'enseignement à distance et le numérique.",
      location: "En ligne / Siège à Ouagadougou",
      faculties: JSON.stringify(["Développement d'Applications", "Réseaux et Systèmes", "Économie Numérique"]),
      admission_requirements: JSON.stringify(["Baccalauréat toutes séries", "Accès à un ordinateur et internet", "Inscription Campus Faso"]),
      website: "https://www.uvbf.bf",
      logo_url: "https://picsum.photos/seed/uvbf/200/200"
    },
    {
      name: "Institut Supérieur de Technologies",
      acronym: "IST",
      description: "Pôle d'excellence en technologies et management au Burkina Faso.",
      location: "Ouagadougou",
      faculties: JSON.stringify(["Génie Industriel", "Génie Civil", "Sciences de Gestion"]),
      admission_requirements: JSON.stringify(["Baccalauréat scientifique ou technique", "Entretien de motivation"]),
      website: "https://www.ist.bf",
      logo_url: "https://picsum.photos/seed/ist/200/200"
    },
    {
      name: "Université Saint Thomas d'Aquin",
      acronym: "USTA",
      description: "Université catholique offrant des formations de haute qualité en santé et agronomie.",
      location: "Ouagadougou (Saaba)",
      faculties: JSON.stringify(["Faculté de Médecine", "Faculté des Sciences et Technologies"]),
      admission_requirements: JSON.stringify(["Baccalauréat série C, D", "Concours d'entrée"]),
      website: "https://www.usta.bf",
      logo_url: "https://picsum.photos/seed/usta/200/200"
    },
    {
      name: "Université Aube Nouvelle Ouaga",
      acronym: "AUN-OUAGA",
      description: "Campus principal de l'Université Aube Nouvelle à Ouagadougou.",
      location: "Ouagadougou",
      faculties: JSON.stringify(["Arts et Communication", "Sciences de la Santé", "Génie Électrique"]),
      admission_requirements: JSON.stringify(["Baccalauréat toutes séries"]),
      website: "https://www.uon.bf",
      logo_url: "https://picsum.photos/seed/aunouaga/200/200"
    },
    {
      name: "Institut Africain de Management",
      acronym: "IAM-OUAGA",
      description: "École de management de référence en Afrique de l'Ouest.",
      location: "Ouagadougou",
      faculties: JSON.stringify(["Management", "Informatique de Gestion"]),
      admission_requirements: JSON.stringify(["Baccalauréat toutes séries"]),
      website: "https://www.iam.bf",
      logo_url: "https://picsum.photos/seed/iam/200/200"
    },
    {
      name: "Burkina Institute of Technology",
      acronym: "BIT",
      description: "Institut technologique innovant situé à Koudougou, axé on les énergies renouvelables et l'informatique.",
      location: "Koudougou",
      faculties: JSON.stringify(["Computer Science", "Electrical Engineering"]),
      admission_requirements: JSON.stringify(["Baccalauréat scientifique"]),
      website: "https://www.bit.bf",
      logo_url: "https://picsum.photos/seed/bit/200/200"
    },
    {
      name: "Institut Supérieur de Génie Électrique",
      acronym: "ISGE-BF",
      description: "Pôle d'excellence pour la formation d'ingénieurs en électricité et maintenance.",
      location: "Ouagadougou",
      faculties: JSON.stringify(["Électricité", "Maintenance Industrielle", "Télécommunications"]),
      admission_requirements: JSON.stringify(["Baccalauréat scientifique ou technique"]),
      website: "https://www.isge-bf.org",
      logo_url: "https://picsum.photos/seed/isge/200/200"
    },
    {
      name: "Institut Supérieur de la Communication",
      acronym: "ISCOM",
      description: "Établissement spécialisé dans les métiers de la communication et du numérique.",
      location: "Ouagadougou",
      faculties: JSON.stringify(["Communication", "Multimédia", "Web"]),
      admission_requirements: JSON.stringify(["Baccalauréat toutes séries"]),
      website: "https://www.iscom.bf",
      logo_url: "https://picsum.photos/seed/iscom/200/200"
    }
  ];

  const insertUni = db.prepare(`
    INSERT INTO universities (name, acronym, description, location, faculties, admission_requirements, website, logo_url)
    VALUES (@name, @acronym, @description, @location, @faculties, @admission_requirements, @website, @logo_url)
  `);

  for (const u of seedUniversities) {
    insertUni.run(u);
  }
}

// Middleware
app.use(express.json());
const upload = multer({ storage: multer.memoryStorage() });

// API Routes
app.get("/api/programs", (req, res) => {
  const programs = db.prepare("SELECT * FROM programs").all();
  res.json(programs.map((p: any) => ({
    ...p,
    series_compatible: JSON.parse(p.series_compatible),
    key_subjects: JSON.parse(p.key_subjects)
  })));
});

app.get("/api/universities", (req, res) => {
  const universities = db.prepare("SELECT * FROM universities").all();
  res.json(universities.map((u: any) => ({
    ...u,
    faculties: JSON.parse(u.faculties),
    admission_requirements: JSON.parse(u.admission_requirements)
  })));
});

app.get("/api/universities/:id", (req, res) => {
  const university = db.prepare("SELECT * FROM universities WHERE id = ?").get(req.params.id) as any;
  if (!university) return res.status(404).json({ error: "Université non trouvée" });
  
  const programs = db.prepare("SELECT * FROM programs WHERE university LIKE ?").all(`%${university.acronym}%`);
  
  res.json({
    ...university,
    faculties: JSON.parse(university.faculties),
    admission_requirements: JSON.parse(university.admission_requirements),
    programs: programs.map((p: any) => ({
      ...p,
      series_compatible: JSON.parse(p.series_compatible),
      key_subjects: JSON.parse(p.key_subjects)
    }))
  });
});

app.get("/api/favorites", (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: "Email requis" });

  const favoriteUniversities = db.prepare(`
    SELECT u.* FROM universities u
    JOIN favorites f ON u.id = f.item_id
    WHERE f.user_email = ? AND f.item_type = 'university'
  `).all(email);

  const favoritePrograms = db.prepare(`
    SELECT p.*, u.id as university_id FROM programs p
    JOIN universities u ON p.university LIKE '%' || u.acronym || '%'
    JOIN favorites f ON p.id = f.item_id
    WHERE f.user_email = ? AND f.item_type = 'program'
  `).all(email);

  res.json({
    universities: favoriteUniversities.map((u: any) => ({
      ...u,
      faculties: JSON.parse(u.faculties),
      admission_requirements: JSON.parse(u.admission_requirements)
    })),
    programs: favoritePrograms.map((p: any) => ({
      ...p,
      series_compatible: JSON.parse(p.series_compatible),
      key_subjects: JSON.parse(p.key_subjects)
    }))
  });
});

app.post("/api/favorites/toggle", (req, res) => {
  const { email, itemId, itemType } = req.body;
  if (!email || !itemId || !itemType) return res.status(400).json({ error: "Email, ID et Type requis" });

  const existing = db.prepare("SELECT id FROM favorites WHERE user_email = ? AND item_id = ? AND item_type = ?").get(email, itemId, itemType);

  if (existing) {
    db.prepare("DELETE FROM favorites WHERE user_email = ? AND item_id = ? AND item_type = ?").run(email, itemId, itemType);
    res.json({ status: "removed" });
  } else {
    db.prepare("INSERT INTO favorites (user_email, item_id, item_type) VALUES (?, ?, ?)").run(email, itemId, itemType);
    res.json({ status: "added" });
  }
});

app.post("/api/analyze", async (req, res) => {
  const { firstName, lastName, bacSeries, gpa, grades, email, year, region, gender } = req.body;

  try {
    const LITERARY_SERIES = ["A1", "A2", "A3", "A4"];
    const SCIENTIFIC_SERIES = ["C", "D"];
    const TECHNICAL_SERIES = ["E", "F1", "F2", "F3", "F4", "G1", "G2", "H", "BAC Pro Télécom", "BAC Pro Génie Civil", "BAC Pro Maintenance", "BAC Pro Électrotechnique", "BAC Pro Comptabilité"];

    // 1. Calculate Skills
    const skillScores: Record<string, number> = {
      Maths: 0,
      Sciences: 0,
      Littérature: 0,
      Économie: 0,
      Technique: 0
    };

    const skillCounts: Record<string, number> = {
      Maths: 0,
      Sciences: 0,
      Littérature: 0,
      Économie: 0,
      Technique: 0
    };

    const SKILL_MAP: Record<string, string[]> = {
      Maths: ["Maths"],
      Sciences: ["SVT", "PC", "Physique-Chimie"],
      Littérature: ["Français", "Philosophie", "Anglais", "Histoire-Géo"],
      Économie: ["Économie", "Comptabilité"],
      Technique: ["Technologie", "Construction", "Électrotechnique", "Mécanique", "Informatique"]
    };

    for (const [subject, grade] of Object.entries(grades)) {
      const val = Number(grade);
      for (const [skill, subjects] of Object.entries(SKILL_MAP)) {
        if (subjects.includes(subject)) {
          skillScores[skill] += val;
          skillCounts[skill]++;
        }
      }
    }

    const finalSkills = Object.fromEntries(
      Object.entries(skillScores).map(([skill, total]) => [
        skill,
        skillCounts[skill] > 0 ? Math.round((total / skillCounts[skill]) * 5) : 50 // Default to 50 if no subjects
      ])
    );

    // 2. Identify Dominant Subjects
    const dominantSubjects = Object.entries(grades)
      .map(([name, grade]) => ({ name, grade: Number(grade) }))
      .sort((a, b) => b.grade - a.grade)
      .slice(0, 3)
      .map(s => s.name);

    // 3. Generate Profile Summary
    let profileSummary = `Profil basé sur une série ${bacSeries} avec une moyenne de ${gpa}/20. `;
    if (gpa >= 16) profileSummary += "Excellent dossier académique ouvrant les portes des filières les plus sélectives. ";
    else if (gpa >= 14) profileSummary += "Très bon dossier avec de solides bases pour réussir dans l'enseignement supérieur. ";
    else if (gpa >= 12) profileSummary += "Dossier équilibré permettant d'accéder à une large gamme de formations. ";
    else profileSummary += "Profil opérationnel orienté vers des formations professionnalisantes. ";

    const topSkill = Object.entries(finalSkills).sort((a, b) => (b[1] as number) - (a[1] as number))[0];
    profileSummary += `Votre force principale réside dans le domaine : ${topSkill[0]}.`;

    // 4. Recommendation Logic
    const programs = db.prepare("SELECT p.*, u.id as university_id FROM programs p LEFT JOIN universities u ON p.university = u.name").all();
    const allRecommendations = programs.map((p: any) => {
      const series = JSON.parse(p.series_compatible);
      const weights = JSON.parse(p.key_subjects);
      
      let isCompatible = series.includes(bacSeries);

      let categoryMatch = false;
      if (LITERARY_SERIES.includes(bacSeries)) {
        categoryMatch = series.some((s: string) => LITERARY_SERIES.includes(s));
      } else if (SCIENTIFIC_SERIES.includes(bacSeries)) {
        categoryMatch = series.some((s: string) => SCIENTIFIC_SERIES.includes(s) || TECHNICAL_SERIES.includes(s));
      } else if (TECHNICAL_SERIES.includes(bacSeries)) {
        categoryMatch = series.some((s: string) => TECHNICAL_SERIES.includes(s));
      }

      let specificScore = 0;
      let specificWeightTotal = 0;
      const breakdown: Record<string, number> = {};

      for (const [subject, weight] of Object.entries(weights)) {
        if (subject === "GPA") continue;
        const val = Number(grades[subject]) || 10;
        specificScore += val * (weight as number);
        specificWeightTotal += (weight as number);
        breakdown[subject] = val;
      }

      const avgSpecific = specificWeightTotal > 0 ? specificScore / specificWeightTotal : 10;
      let finalScore = ((avgSpecific / 20) * 70) + ((gpa / 20) * 30);

      if (!categoryMatch) {
        finalScore *= 0.5;
      } else if (isCompatible) {
        finalScore += 5;
      }

      // Success Prediction
      let successPrediction = "Moyenne";
      if (gpa >= 15 && p.difficulty !== "Très Élevé") successPrediction = "Élevée";
      else if (gpa < 12 && p.difficulty === "Très Élevé") successPrediction = "Modérée";

      // Salary Potential (Mock logic based on trait)
      let salaryPotential = "Moyen";
      if (["technical", "analytical"].includes(p.trait)) salaryPotential = "Élevé";
      if (p.name.toLowerCase().includes("médecine") || p.name.toLowerCase().includes("informatique") || p.name.toLowerCase().includes("data")) salaryPotential = "Très Élevé";

      // International Prospects
      const internationalProspects = ["technical", "analytical", "scientific"].includes(p.trait) || p.name.toLowerCase().includes("international");

      return {
        id: p.id,
        name: p.name,
        university: p.university,
        universityId: p.university_id,
        compatibilityScore: Math.min(100, Math.round(finalScore)),
        scoreBreakdown: breakdown,
        explanation: categoryMatch 
          ? `Cette filière correspond à votre profil ${LITERARY_SERIES.includes(bacSeries) ? 'Littéraire' : SCIENTIFIC_SERIES.includes(bacSeries) ? 'Scientifique' : 'Technique'}.`
          : `Filière de reconversion possible selon vos notes.`,
        success_rate: p.success_rate,
        difficulty: p.difficulty,
        career_paths: p.career_paths,
        trait: p.trait,
        successPrediction,
        salaryPotential,
        internationalProspects,
        isCompatible,
        categoryMatch
      };
    })
    .filter((r: any) => r.categoryMatch || r.isCompatible)
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    // Diversity Logic: Ensure 12 programs from 8-12 universities
    const selected: any[] = [];
    const universityCounts: Record<string, number> = {};
    
    for (const rec of allRecommendations) {
      if (!universityCounts[rec.university]) {
        selected.push(rec);
        universityCounts[rec.university] = 1;
      }
      if (selected.length === 12) break;
    }

    if (selected.length < 12) {
      for (const rec of allRecommendations) {
        if (!selected.find(s => s.id === rec.id)) {
          selected.push(rec);
          universityCounts[rec.university] = (universityCounts[rec.university] || 0) + 1;
        }
        if (selected.length === 12) break;
      }
    }

    // 5. Strategic Advice
    let strategicAdvice = "Concentrez-vous sur les matières fondamentales de votre filière choisie dès le premier semestre. ";
    if (gpa < 12) strategicAdvice += "Envisagez des cours de soutien ou des remises à niveau dans les matières scientifiques si vous choisissez une filière technique. ";
    strategicAdvice += "Le marché du travail au Burkina Faso recherche activement des profils techniques et numériques.";

    const finalResponse = {
      analysis: {
        dominantSubjects,
        skills: finalSkills,
        profileSummary
      },
      recommendations: selected,
      strategicAdvice
    };

    // Save result (simplified for persistence)
    db.prepare(`
      INSERT INTO analysis_results (first_name, last_name, user_email, bac_series, gpa, year, region, gender, grades, recommendations)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(firstName, lastName, email, bacSeries, gpa, year, region, gender, JSON.stringify(grades), JSON.stringify(selected));

    res.json(finalResponse);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de l'analyse" });
  }
});

// Gemini OCR / Analysis (Optional Bonus)
app.post("/api/ocr", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Aucun fichier n'a été téléchargé." });

  // Basic file validation
  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    return res.status(400).json({ error: "Format de fichier non supporté. Veuillez utiliser un PDF ou une image (JPG, PNG, WebP)." });
  }

  if (req.file.size > 10 * 1024 * 1024) {
    return res.status(400).json({ error: "Le fichier est trop volumineux (max 10 Mo)." });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const model = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Analyse ce document de relevé de notes du baccalauréat du Burkina Faso. Si le document est illisible, flou ou ne semble pas être un relevé de notes, réponds uniquement avec un objet JSON contenant une clé 'error' décrivant le problème (ex: 'Image trop floue', 'Document non reconnu'). Sinon, extrais les informations et retourne un objet JSON avec les clés: firstName, lastName, series, gpa, et un objet grades contenant les matières." },
            { inlineData: { data: req.file.buffer.toString("base64"), mimeType: req.file.mimetype } }
          ]
        }
      ],
      config: { responseMimeType: "application/json" }
    });

    const result = JSON.parse(model.text || "{}");
    
    if (result.error) {
      return res.status(422).json({ error: result.error });
    }

    if (!result.series && !result.grades) {
      return res.status(422).json({ error: "Impossible d'extraire des données exploitables. Assurez-vous que le document est bien un relevé de notes lisible." });
    }

    res.json(result);
  } catch (error: any) {
    console.error("OCR Error:", error);
    let message = "Une erreur technique est survenue lors de l'analyse.";
    if (error.message?.includes("API key")) {
      message = "Erreur de configuration du service d'IA.";
    } else if (error.message?.includes("quota") || error.message?.includes("429")) {
      message = "Le service est temporairement surchargé. Veuillez réessayer dans quelques instants.";
    }
    res.status(500).json({ error: message });
  }
});

// Admin Auth
// Admin Routes
app.get("/api/admin/results", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Non autorisé" });
  }
  
  try {
    const results = db.prepare("SELECT * FROM analysis_results ORDER BY created_at DESC LIMIT 100").all();
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  // Simple check for demo (in real app, use hashed passwords)
  if (username === "admin" && password === "admin123") {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ token });
  } else {
    res.status(401).json({ error: "Identifiants invalides" });
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
