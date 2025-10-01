import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiUser, FiLogOut, FiStar, FiDatabase, FiSettings, FiUsers, FiBarChart3, FiShield } = FiIcons;

const Header = () => {
  const { user, profile, logout, isAdmin } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Benutzer';
  const roleDisplay = profile?.role === 'admin' ? 'Administrator' : 'Benutzer';
  const roleColor = profile?.role === 'admin' ? 'text-red-600' : 'text-green-600';

  const navigationItems = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: FiBarChart3,
      roles: ['user', 'admin']
    },
    {
      path: '/admin',
      label: 'Benutzerverwaltung',
      icon: FiUsers,
      roles: ['admin']
    }
  ];

  const visibleItems = navigationItems.filter(item => 
    item.roles.includes(profile?.role)
  );

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <SafeIcon icon={FiStar} className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Bewertungsportal
              </h1>
              <div className="flex items-center text-xs text-gray-500">
                <SafeIcon icon={FiDatabase} className="h-3 w-3 mr-1" />
                <span>Supabase Connected</span>
                {profile?.role === 'admin' && (
                  <>
                    <span className="mx-1">•</span>
                    <SafeIcon icon={FiShield} className="h-3 w-3 mr-1" />
                    <span className="text-red-600 font-medium">Admin</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-6">
            {visibleItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <SafeIcon icon={item.icon} className="h-4 w-4 mr-2" />
                {item.label}
              </Link>
            ))}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm text-gray-600">
              <SafeIcon icon={FiUser} className="h-4 w-4 mr-2" />
              <div className="flex flex-col items-end">
                <span className="font-medium">{displayName}</span>
                <div className="flex items-center text-xs">
                  <span className="text-gray-400">{user?.email}</span>
                  <span className="mx-1 text-gray-300">•</span>
                  <span className={`font-medium ${roleColor}`}>{roleDisplay}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <SafeIcon icon={FiLogOut} className="h-4 w-4 mr-2" />
              Abmelden
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;