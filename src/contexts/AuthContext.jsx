import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, checkUserRole } from '../lib/supabase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    // Lade aktuellen Benutzer beim Start
    const loadUser = async () => {
      try {
        const { user, error } = await authService.getCurrentUser();
        if (user && !error) {
          setUser(user);
          // Lade Benutzerprofil mit Rolle
          const { data: profileData } = await authService.getUserProfile(user.id);
          setProfile(profileData);
        }
      } catch (error) {
        console.error('Fehler beim Laden des Benutzers:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();

    // Höre auf Auth-Änderungen
    const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        // Lade Benutzerprofil mit Rolle
        const { data: profileData } = await authService.getUserProfile(session.user.id);
        setProfile(profileData);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const { data, error } = await authService.signIn(email, password);
      
      if (error) {
        return { 
          success: false, 
          error: getGermanErrorMessage(error.message) 
        };
      }
      
      if (data.user) {
        setUser(data.user);
        // Lade Benutzerprofil mit Rolle
        const { data: profileData } = await authService.getUserProfile(data.user.id);
        setProfile(profileData);
        return { success: true };
      }
      
      return { success: false, error: 'Unbekannter Fehler beim Anmelden' };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: 'Netzwerkfehler. Bitte versuchen Sie es erneut.' 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    try {
      setLoading(true);
      const { data, error } = await authService.signUp(email, password, name);
      
      if (error) {
        return { 
          success: false, 
          error: getGermanErrorMessage(error.message) 
        };
      }
      
      if (data.user) {
        setUser(data.user);
        // Das Profil wird automatisch durch den Trigger erstellt
        return { success: true };
      }
      
      return { success: false, error: 'Unbekannter Fehler bei der Registrierung' };
    } catch (error) {
      console.error('Register error:', error);
      return { 
        success: false, 
        error: 'Netzwerkfehler. Bitte versuchen Sie es erneut.' 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authService.signOut();
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Rolle prüfen
  const hasRole = (requiredRole) => {
    if (!profile) return false;
    if (requiredRole === 'admin') return profile.role === 'admin';
    if (requiredRole === 'user') return ['user', 'admin'].includes(profile.role);
    return false;
  };

  const isAdmin = () => hasRole('admin');
  const isUser = () => hasRole('user');

  // Deutsche Fehlermeldungen
  const getGermanErrorMessage = (errorMessage) => {
    const errorMap = {
      'Invalid login credentials': 'Ungültige Anmeldedaten',
      'Email not confirmed': 'E-Mail-Adresse noch nicht bestätigt',
      'User already registered': 'Benutzer bereits registriert',
      'Password should be at least 6 characters': 'Passwort muss mindestens 6 Zeichen lang sein',
      'Invalid email': 'Ungültige E-Mail-Adresse',
      'Signup is disabled': 'Registrierung ist deaktiviert',
      'Email rate limit exceeded': 'Zu viele E-Mail-Versuche. Bitte warten Sie.',
      'Invalid password': 'Ungültiges Passwort'
    };
    
    return errorMap[errorMessage] || errorMessage || 'Ein unbekannter Fehler ist aufgetreten';
  };

  const value = {
    user,
    profile,
    login,
    register,
    logout,
    loading,
    hasRole,
    isAdmin,
    isUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};