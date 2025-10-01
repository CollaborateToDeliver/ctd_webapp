import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { userManagementService, ratingService } from '../lib/supabase';
import Header from './Header';
import UserManagement from './UserManagement';
import AdminStats from './AdminStats';
import AdminActions from './AdminActions';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiUsers, FiBarChart3, FiActivity, FiShield, FiAlertCircle } = FiIcons;

const AdminDashboard = () => {
  const { profile, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin()) {
      setError('Zugriff verweigert. Sie benötigen Administrator-Rechte.');
      setLoading(false);
      return;
    }
    setLoading(false);
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Lade Admin-Dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center">
              <SafeIcon icon={FiAlertCircle} className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-800">Zugriff verweigert</h3>
                <p className="text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      id: 'stats',
      label: 'Statistiken',
      icon: FiBarChart3,
      component: AdminStats
    },
    {
      id: 'users',
      label: 'Benutzerverwaltung',
      icon: FiUsers,
      component: UserManagement
    },
    {
      id: 'actions',
      label: 'Admin-Aktionen',
      icon: FiActivity,
      component: AdminActions
    }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || AdminStats;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <SafeIcon icon={FiShield} className="h-8 w-8 text-red-600 mr-3" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Administrator-Dashboard
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                Benutzerverwaltung und System-Statistiken
              </p>
            </div>
          </div>
          
          {/* Willkommens-Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  Willkommen, {profile?.full_name}!
                </h2>
                <p className="text-blue-100 mt-1">
                  Sie haben Administrator-Rechte und können alle Systemfunktionen verwalten.
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">Admin</div>
                <div className="text-blue-100 text-sm">Vollzugriff</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <SafeIcon icon={tab.icon} className="h-5 w-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm border">
          <ActiveComponent />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;