import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ratingService } from '../lib/supabase';
import RatingCard from './RatingCard';
import Header from './Header';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiHeart, FiEye, FiMessageCircle, FiBarChart3, FiSave, FiCheck, FiLoader } = FiIcons;

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [ratings, setRatings] = useState({
    vertrauen: 0,
    transparenz: 0,
    kommunikation: 0
  });
  const [hasRated, setHasRated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      loadRatings();
    }
  }, [user]);

  const loadRatings = async () => {
    try {
      setLoading(true);
      const { data, error } = await ratingService.getRating(user.id);
      
      if (error && error.code !== 'PGRST116') { // PGRST116 = No rows found
        console.error('Fehler beim Laden der Bewertungen:', error);
        setError('Fehler beim Laden der Bewertungen');
        return;
      }
      
      if (data) {
        setRatings({
          vertrauen: data.vertrauen || 0,
          transparenz: data.transparenz || 0,
          kommunikation: data.kommunikation || 0
        });
        setHasRated(true);
      }
    } catch (error) {
      console.error('Fehler beim Laden der Bewertungen:', error);
      setError('Fehler beim Laden der Bewertungen');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = async (category, rating) => {
    const newRatings = {
      ...ratings,
      [category]: rating
    };
    setRatings(newRatings);
    
    // Automatisch speichern
    await saveRatings(newRatings);
  };

  const saveRatings = async (ratingsToSave = ratings) => {
    try {
      setSaving(true);
      setError('');
      
      const { error } = await ratingService.saveRating(user.id, ratingsToSave);
      
      if (error) {
        console.error('Fehler beim Speichern:', error);
        setError('Fehler beim Speichern der Bewertung');
        return;
      }
      
      setHasRated(true);
      setSaveSuccess(true);
      
      // Erfolgs-Animation nach 2 Sekunden ausblenden
      setTimeout(() => setSaveSuccess(false), 2000);
      
    } catch (error) {
      console.error('Fehler beim Speichern:', error);
      setError('Netzwerkfehler beim Speichern');
    } finally {
      setSaving(false);
    }
  };

  const resetRatings = async () => {
    const resetRatings = {
      vertrauen: 0,
      transparenz: 0,
      kommunikation: 0
    };
    setRatings(resetRatings);
    await saveRatings(resetRatings);
    setHasRated(false);
  };

  const ratingCategories = [
    {
      key: 'vertrauen',
      title: 'Vertrauen',
      description: 'Wie sehr vertrauen Sie unserer Organisation?',
      icon: FiHeart,
      color: 'text-red-500'
    },
    {
      key: 'transparenz',
      title: 'Transparenz',
      description: 'Wie transparent empfinden Sie unsere Kommunikation?',
      icon: FiEye,
      color: 'text-blue-500'
    },
    {
      key: 'kommunikation',
      title: 'Kommunikation',
      description: 'Wie bewerten Sie unsere Kommunikationsqualität?',
      icon: FiMessageCircle,
      color: 'text-green-500'
    }
  ];

  const averageRating = Object.values(ratings).reduce((sum, rating) => sum + rating, 0) / 3;
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Benutzer';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Bewertungen werden geladen...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Willkommen, {displayName}!
          </h1>
          <p className="text-lg text-gray-600">
            Bewerten Sie unsere Leistung in den folgenden Bereichen
          </p>
          
          {/* Speicher-Status */}
          <div className="mt-4 flex items-center justify-center">
            {saving && (
              <div className="flex items-center text-blue-600">
                <SafeIcon icon={FiLoader} className="h-4 w-4 mr-2 animate-spin" />
                <span className="text-sm">Wird gespeichert...</span>
              </div>
            )}
            {saveSuccess && (
              <div className="flex items-center text-green-600">
                <SafeIcon icon={FiCheck} className="h-4 w-4 mr-2" />
                <span className="text-sm">Erfolgreich gespeichert!</span>
              </div>
            )}
            {error && (
              <div className="text-red-600 text-sm">
                {error}
              </div>
            )}
          </div>
        </div>

        {hasRated && averageRating > 0 && (
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <SafeIcon icon={FiBarChart3} className="h-6 w-6 text-blue-500 mr-3" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Ihre Gesamtbewertung
                  </h3>
                  <p className="text-sm text-gray-600">
                    Durchschnitt aller Kategorien
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600">
                  {averageRating.toFixed(1)}/5
                </div>
                <button
                  onClick={resetRatings}
                  disabled={saving}
                  className="text-sm text-gray-500 hover:text-gray-700 mt-1 disabled:opacity-50"
                >
                  Zurücksetzen
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
          {ratingCategories.map((category) => (
            <RatingCard
              key={category.key}
              title={category.title}
              description={category.description}
              icon={category.icon}
              iconColor={category.color}
              rating={ratings[category.key]}
              onRatingChange={(rating) => handleRatingChange(category.key, rating)}
              disabled={saving}
            />
          ))}
        </div>

        <div className="mt-12 bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Über diese Bewertung
          </h2>
          <div className="space-y-3 text-sm text-gray-600">
            <p>
              <strong>Vertrauen:</strong> Bewerten Sie das Vertrauen, das Sie in unsere Organisation haben. 
              Dies umfasst Zuverlässigkeit, Glaubwürdigkeit und Integrität.
            </p>
            <p>
              <strong>Transparenz:</strong> Beurteilen Sie, wie offen und nachvollziehbar unsere 
              Prozesse und Entscheidungen für Sie sind.
            </p>
            <p>
              <strong>Kommunikation:</strong> Bewerten Sie die Qualität, Klarheit und Häufigkeit 
              unserer Kommunikation mit Ihnen.
            </p>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center text-xs text-gray-500">
              <SafeIcon icon={FiSave} className="h-3 w-3 mr-1" />
              Ihre Bewertungen werden automatisch in der Datenbank gespeichert
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;