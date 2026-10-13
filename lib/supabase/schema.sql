-- Schéma réel utilisé par le code HOUETOR TEACH
-- Ce fichier est à exécuter dans l'éditeur SQL Supabase

-- 1. Table profiles
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('super_admin', 'admin', 'student')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pour les bases existantes, exécuter cette migration manuellement :
-- ALTER TABLE sessions ADD COLUMN IF NOT EXISTS paid BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Table sessions
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  created_by TEXT REFERENCES profiles(id),
  admin_ids JSONB DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  max_students INTEGER NOT NULL DEFAULT 10,
  paid BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Table participants
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES profiles(id),
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student')),
  hand_raised BOOLEAN NOT NULL DEFAULT FALSE,
  screen_active BOOLEAN NOT NULL DEFAULT FALSE,
  webcam_active BOOLEAN NOT NULL DEFAULT FALSE,
  mic_active BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Table hand_raise_events
CREATE TABLE IF NOT EXISTS hand_raise_events (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  resolved_status TEXT NOT NULL DEFAULT 'pending' CHECK (resolved_status IN ('pending', 'resolved'))
);

-- 5. Indexes pour performance
CREATE INDEX IF NOT EXISTS idx_participants_session ON participants(session_id);
CREATE INDEX IF NOT EXISTS idx_participants_user ON participants(user_id);
CREATE INDEX IF NOT EXISTS idx_hand_raise_session ON hand_raise_events(session_id);
CREATE INDEX IF NOT EXISTS idx_hand_raise_resolved ON hand_raise_events(resolved_status);

-- 6. Row Level Security (RLS)
-- Activer RLS sur toutes les tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE hand_raise_events ENABLE ROW LEVEL SECURITY;

-- Politiques profiles
CREATE POLICY "users_read_own_profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_update_own_profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "admins_read_profiles_in_session" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM participants p
      JOIN sessions s ON s.id = p.session_id
      WHERE p.user_id = profiles.id
      AND (s.admin_ids ?| ARRAY[auth.uid()::text] OR s.created_by = auth.uid())
    )
  );

-- Politiques sessions
CREATE POLICY "admins_manage_own_sessions" ON sessions
  FOR ALL USING (
    auth.uid() = created_by
    OR admin_ids ?| ARRAY[auth.uid()::text]
  );

CREATE POLICY "students_read_joined_sessions" ON sessions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM participants
      WHERE session_id = sessions.id AND user_id = auth.uid()
    )
  );

-- Politiques participants
CREATE POLICY "users_read_own_participations" ON participants
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "admins_read_session_participants" ON participants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE id = participants.session_id
      AND (created_by = auth.uid() OR admin_ids ?| ARRAY[auth.uid()::text])
    )
  );

CREATE POLICY "students_insert_own_participation" ON participants
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "students_update_own_participation" ON participants
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "admins_update_participant_webcam" ON participants
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE id = participants.session_id
      AND (created_by = auth.uid() OR admin_ids ?| ARRAY[auth.uid()::text])
    )
  );

-- Politiques hand_raise_events
CREATE POLICY "users_read_own_hand_raises" ON hand_raise_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM participants
      WHERE id = hand_raise_events.participant_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "admins_read_session_hand_raises" ON hand_raise_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE id = hand_raise_events.session_id
      AND (created_by = auth.uid() OR admin_ids ?| ARRAY[auth.uid()::text])
    )
  );

CREATE POLICY "students_insert_own_hand_raises" ON hand_raise_events
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM participants
      WHERE id = hand_raise_events.participant_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "admins_resolve_hand_raises" ON hand_raise_events
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM sessions
      WHERE id = hand_raise_events.session_id
      AND (created_by = auth.uid() OR admin_ids ?| ARRAY[auth.uid()::text])
    )
  );

-- 7. Trigger auto: créer un profil lors de l'inscription Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
