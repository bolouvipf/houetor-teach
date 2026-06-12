import { UserRole } from './interfaces';

// Définition des interfaces pour les types de données
interface ProfileType {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

interface SessionType {
  id: string;
  user_id: string;
  started_at: Date;
  ended_at?: Date;
}

interface ParticipantType {
  session_id: string;
  user_id: string;
  joined_at: Date;
}

interface HandRaiseEventType {
  id: string;
  participant_id: string;
  raised_at: Date;
  resolved_at?: Date;
}

interface LiveKitTokenType {
  token: string;
  expires_at: Date;
}

// Définition du schéma Supabase
export const schema = `
-- Création de la table Profile
CREATE TABLE IF NOT EXISTS Profile (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'moderator', 'user')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Création de la table Session
CREATE TABLE IF NOT EXISTS Session (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES Profile(id),
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ended_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Création de la table Participant
CREATE TABLE IF NOT EXISTS Participant (
  session_id TEXT REFERENCES Session(id),
  user_id TEXT REFERENCES Profile(id),
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Création de la table HandRaiseEvent
CREATE TABLE IF NOT EXISTS HandRaiseEvent (
  id TEXT PRIMARY KEY,
  participant_id TEXT REFERENCES Participant(id),
  raised_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Création de la table LiveKitToken
CREATE TABLE IF NOT EXISTS LiveKitToken (
  token TEXT PRIMARY KEY,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
`;

// Définition des exports
export const EXPORTED_SYMBOLS = ['schema'];