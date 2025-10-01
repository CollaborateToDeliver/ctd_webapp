import React, { useState, useEffect } from 'react';
import { userManagementService, ratingService } from '../lib/supabase';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiUsers, FiUserCheck, FiShield, FiUserPlus, FiStar, FiTrendingUp, FiActivity } = FiIcons;

const AdminStats = () => {
  const [userStats, setUserStats] = useState(null);
  const [ratingStats, setRatingStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Benutzer-Statistiken laden
      const { data: userStatsData, error: userError } = await userManagementService.getUserStats();
      if (userError) throw userError;
      
      // Bewertungs-Statistiken laden
      const { data: ratingStatsData, error: ratingError } = await ratingService.getRatingStats();
      if (ratingError) throw ratingError;
      
      setUserStats(userStatsData);
      setRatingStats(ratingStatsData);
      
    } catch (error) {
      console.error('Fehler beim Laden der Statistiken:', error);
      setError('Fehler beim Laden der Statistiken');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Lade Statistiken...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Gesamtbenutzer',
      value: userStats?.totalUsers || 0,
      icon: FiUsers,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Alle registrierten Benutzer'
    },
    {
      title: 'Aktive Benutzer',
      value: userStats?.activeUsers || 0,
      icon: FiUserCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Derzeit aktive Benutzer'
    },
    {
      title: 'Administratoren',
      value: userStats?.adminUsers || 0,
      icon: FiShield,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Benutzer mit Admin-Rechten'
    },
    {
      title: 'Neue Benutzer (7 Tage)',
      value: userStats?.newUsers || 0,
      icon: FiUserPlus,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Registrierungen der letzten 7 Tage'
    }
  ];

  const ratingCards = [
    {
      title: 'Gesamtbewertungen',
      value: ratingStats?.totalRatings || 0,
      icon: FiStar,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      description: 'Anzahl aller Bewertungen'
    },
    {
      title: 'Ø Vertrauen',
      value: ratingStats?.averages?.vertrauen ? ratingStats.averages.vertrauen.toFixed(1) : '0.0',
      icon: FiTrendingUp,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Durchschnittliche Vertrauensbewertung'
    },
    {
      title: 'Ø Transparenz',
      value: ratingStats?.averages?.transparenz ? ratingStats.averages.transparenz.toFixed(1) : '0.0',
      icon: FiTrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Durchschnittliche Transparenzbewertung'
    },
    {
      title: 'Ø Kommunikation',
      value: ratingStats?.averages?.kommunikation ? ratingStats.averages.kommunikation.toFixed(1) : '0.0',
      icon: FiTrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Durchschnittliche Kommunikationsbewertung'
    }
  ];

  return (
    <div className="p-6">
      {/* Benutzer-Statistiken */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <SafeIcon icon={FiUsers} className="h-6 w-6 mr-2" />
          Benutzer-Statistiken
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                  <SafeIcon icon={stat.icon} className="h-6 w-6" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-gray-500">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bewertungs-Statistiken */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <SafeIcon icon={FiStar} className="h-6 w-6 mr-2" />
          Bewertungs-Statistiken
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ratingCards.map((stat, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center">
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                  <SafeIcon icon={stat.icon} className="h-6 w-6" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    {stat.title.includes('Ø') && <span className="ml-1 text-sm text-gray-500">/5</span>}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-gray-500">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bewertungsverteilung */}
      {ratingStats?.distribution && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <SafeIcon icon={FiActivity} className="h-6 w-6 mr-2" />
            Bewertungsverteilung
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {['vertrauen', 'transparenz', 'kommunikation'].map((category) => (
              <div key={category} className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 capitalize">
                  {category}
                </h3>
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = ratingStats.distribution[category][rating] || 0;
                    const total = ratingStats.totalRatings || 1;
                    const percentage = ((count / total) * 100).toFixed(1);
                    
                    return (
                      <div key={rating} className="flex items-center">
                        <div className="flex items-center w-16">
                          <span className="text-sm text-gray-600">{rating}</span>
                          <SafeIcon icon={FiStar} className="h-4 w-4 text-yellow-400 ml-1" />
                        </div>
                        <div className="flex-1 mx-3">
                          <div className="bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                        <div className="w-20 text-right">
                          <span className="text-sm text-gray-600">{count} ({percentage}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStats;