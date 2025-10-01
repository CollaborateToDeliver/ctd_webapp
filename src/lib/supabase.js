import { createClient } from '@supabase/supabase-js'

// Supabase-Konfiguration mit den echten Credentials
const SUPABASE_URL = 'https://ryjkwetxtlfqpiocohth.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5amt3ZXR4dGxmcXBpb2NvaHRoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEyNjQyMDMsImV4cCI6MjA2Njg0MDIwM30.YqLgn8K6IJKZaKVp8E_P7hYCgub_qKyFRsJJocyIb-g'

if (SUPABASE_URL === 'https://<PROJECT-ID>.supabase.co' || SUPABASE_ANON_KEY === '<ANON_KEY>') {
  throw new Error('Missing Supabase variables');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})

// Authentifizierungsfunktionen
export const authService = {
  // Registrierung mit E-Mail-Bestätigung deaktiviert
  async signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        },
        emailRedirectTo: undefined // Keine E-Mail-Bestätigung
      }
    });
    return { data, error };
  },

  // Anmeldung mit Last-Login Update
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    // Update last_login bei erfolgreichem Login
    if (data.user && !error) {
      await supabase
        .from('user_profiles_ctd2024')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id);
    }
    
    return { data, error };
  },

  // Abmeldung
  async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Aktueller Benutzer
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },

  // Auth-Status-Listener
  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback);
  },

  // Benutzerprofil laden
  async getUserProfile(userId) {
    const { data, error } = await supabase
      .from('user_profiles_ctd2024')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
  }
};

// User Management Service
export const userManagementService = {
  // Alle Benutzer laden (nur für Admins)
  async getAllUsers() {
    const { data, error } = await supabase
      .from('user_profiles_ctd2024')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Benutzer-Status ändern (aktivieren/deaktivieren)
  async toggleUserStatus(userId, isActive) {
    const { data, error } = await supabase
      .from('user_profiles_ctd2024')
      .update({ 
        is_active: isActive,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
    
    // Log admin action
    if (!error) {
      await this.logAdminAction(
        'toggle_user_status',
        userId,
        `User ${isActive ? 'activated' : 'deactivated'}`
      );
    }
    
    return { data, error };
  },

  // Benutzer-Rolle ändern
  async updateUserRole(userId, newRole) {
    const { data, error } = await supabase
      .from('user_profiles_ctd2024')
      .update({ 
        role: newRole,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
    
    // Log admin action
    if (!error) {
      await this.logAdminAction(
        'change_user_role',
        userId,
        `Role changed to ${newRole}`
      );
    }
    
    return { data, error };
  },

  // Benutzer löschen (soft delete durch Deaktivierung)
  async deleteUser(userId) {
    const { data, error } = await supabase
      .from('user_profiles_ctd2024')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
    
    // Log admin action
    if (!error) {
      await this.logAdminAction(
        'delete_user',
        userId,
        'User deleted (deactivated)'
      );
    }
    
    return { data, error };
  },

  // Admin-Aktion protokollieren
  async logAdminAction(actionType, targetUserId, description) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (user) {
      const { error } = await supabase
        .from('admin_actions_ctd2024')
        .insert({
          admin_id: user.id,
          action_type: actionType,
          target_user_id: targetUserId,
          description: description
        });
      
      if (error) {
        console.error('Error logging admin action:', error);
      }
    }
  },

  // Admin-Aktionen laden
  async getAdminActions(limit = 50) {
    const { data, error } = await supabase
      .from('admin_actions_ctd2024')
      .select(`
        *,
        admin:admin_id(full_name, email),
        target_user:target_user_id(full_name, email)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);
    return { data, error };
  },

  // Benutzer-Statistiken
  async getUserStats() {
    // Gesamtanzahl Benutzer
    const { data: totalUsers, error: totalError } = await supabase
      .from('user_profiles_ctd2024')
      .select('id', { count: 'exact' });

    // Aktive Benutzer
    const { data: activeUsers, error: activeError } = await supabase
      .from('user_profiles_ctd2024')
      .select('id', { count: 'exact' })
      .eq('is_active', true);

    // Admin-Benutzer
    const { data: adminUsers, error: adminError } = await supabase
      .from('user_profiles_ctd2024')
      .select('id', { count: 'exact' })
      .eq('role', 'admin');

    // Neue Benutzer in den letzten 7 Tagen
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { data: newUsers, error: newError } = await supabase
      .from('user_profiles_ctd2024')
      .select('id', { count: 'exact' })
      .gte('created_at', sevenDaysAgo.toISOString());

    if (totalError || activeError || adminError || newError) {
      return { 
        data: null, 
        error: totalError || activeError || adminError || newError 
      };
    }

    return {
      data: {
        totalUsers: totalUsers?.length || 0,
        activeUsers: activeUsers?.length || 0,
        adminUsers: adminUsers?.length || 0,
        newUsers: newUsers?.length || 0
      },
      error: null
    };
  }
};

// Bewertungsfunktionen (erweitert für Admin-Zugriff)
export const ratingService = {
  // Bewertung speichern/aktualisieren
  async saveRating(userId, ratings) {
    const { data, error } = await supabase
      .from('user_ratings_ctd2024')
      .upsert({
        user_id: userId,
        vertrauen: ratings.vertrauen,
        transparenz: ratings.transparenz,
        kommunikation: ratings.kommunikation,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });
    return { data, error };
  },

  // Bewertung laden
  async getRating(userId) {
    const { data, error } = await supabase
      .from('user_ratings_ctd2024')
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  // Alle Bewertungen laden (für Statistiken und Admins)
  async getAllRatings() {
    const { data, error } = await supabase
      .from('user_ratings_ctd2024')
      .select(`
        *,
        user:user_profiles_ctd2024!user_ratings_ctd2024_user_id_fkey(full_name, email)
      `);
    return { data, error };
  },

  // Durchschnittsbewertungen berechnen
  async getAverageRatings() {
    const { data, error } = await supabase
      .from('user_ratings_ctd2024')
      .select('vertrauen, transparenz, kommunikation');
    
    if (error) return { data: null, error };
    
    if (data && data.length > 0) {
      const averages = {
        vertrauen: data.reduce((sum, r) => sum + (r.vertrauen || 0), 0) / data.length,
        transparenz: data.reduce((sum, r) => sum + (r.transparenz || 0), 0) / data.length,
        kommunikation: data.reduce((sum, r) => sum + (r.kommunikation || 0), 0) / data.length
      };
      return { data: averages, error: null };
    }
    
    return { data: { vertrauen: 0, transparenz: 0, kommunikation: 0 }, error: null };
  },

  // Bewertungs-Statistiken für Admins
  async getRatingStats() {
    const { data, error } = await supabase
      .from('user_ratings_ctd2024')
      .select('vertrauen, transparenz, kommunikation, created_at');
    
    if (error) return { data: null, error };
    
    const stats = {
      totalRatings: data.length,
      averages: {
        vertrauen: 0,
        transparenz: 0,
        kommunikation: 0
      },
      distribution: {
        vertrauen: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        transparenz: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        kommunikation: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      }
    };
    
    if (data.length > 0) {
      // Durchschnitte berechnen
      stats.averages.vertrauen = data.reduce((sum, r) => sum + (r.vertrauen || 0), 0) / data.length;
      stats.averages.transparenz = data.reduce((sum, r) => sum + (r.transparenz || 0), 0) / data.length;
      stats.averages.kommunikation = data.reduce((sum, r) => sum + (r.kommunikation || 0), 0) / data.length;
      
      // Verteilung berechnen
      data.forEach(rating => {
        if (rating.vertrauen >= 1 && rating.vertrauen <= 5) {
          stats.distribution.vertrauen[rating.vertrauen]++;
        }
        if (rating.transparenz >= 1 && rating.transparenz <= 5) {
          stats.distribution.transparenz[rating.transparenz]++;
        }
        if (rating.kommunikation >= 1 && rating.kommunikation <= 5) {
          stats.distribution.kommunikation[rating.kommunikation]++;
        }
      });
    }
    
    return { data: stats, error: null };
  }
};

// Utility-Funktion für Rollen-Check
export const checkUserRole = async (requiredRole = 'admin') => {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return { hasPermission: false, user: null, profile: null };
  
  const { data: profile } = await supabase
    .from('user_profiles_ctd2024')
    .select('*')
    .eq('id', user.id)
    .single();
  
  const hasPermission = profile?.role === requiredRole || 
                       (requiredRole === 'user' && ['user', 'admin'].includes(profile?.role));
  
  return { hasPermission, user, profile };
};

export default supabase;