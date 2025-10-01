import { createClient } from '@supabase/supabase-js';

// Diese Werte müssen durch Ihre tatsächlichen Supabase-Credentials ersetzt werden
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Authentifizierungsfunktionen für Supabase
export const authService = {
  // Registrierung
  async signUp(email, password, userData) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });
    return { data, error };
  },

  // Anmeldung
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  // Abmeldung
  async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Aktueller Benutzer
  getCurrentUser() {
    return supabase.auth.getUser();
  },

  // Auth-Status-Listener
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// Bewertungsfunktionen für Supabase
export const ratingService = {
  // Bewertung speichern/aktualisieren
  async saveRating(userId, ratings) {
    const { data, error } = await supabase
      .from('user_ratings')
      .upsert({
        user_id: userId,
        vertrauen: ratings.vertrauen,
        transparenz: ratings.transparenz,
        kommunikation: ratings.kommunikation,
        updated_at: new Date().toISOString()
      });
    return { data, error };
  },

  // Bewertung laden
  async getRating(userId) {
    const { data, error } = await supabase
      .from('user_ratings')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Alle Bewertungen laden (für Admin)
  async getAllRatings() {
    const { data, error } = await supabase
      .from('user_ratings')
      .select('*');
    return { data, error };
  }
};

/*
SQL für Supabase-Tabelle (in der SQL-Konsole ausführen):

CREATE TABLE user_ratings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vertrauen INTEGER CHECK (vertrauen >= 0 AND vertrauen <= 5),
  transparenz INTEGER CHECK (transparenz >= 0 AND transparenz <= 5),
  kommunikation INTEGER CHECK (kommunikation >= 0 AND kommunikation <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- RLS (Row Level Security) aktivieren
ALTER TABLE user_ratings ENABLE ROW LEVEL SECURITY;

-- Policy: Benutzer können nur ihre eigenen Bewertungen sehen und bearbeiten
CREATE POLICY "Users can view own ratings" ON user_ratings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own ratings" ON user_ratings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ratings" ON user_ratings
  FOR UPDATE USING (auth.uid() = user_id);
*/