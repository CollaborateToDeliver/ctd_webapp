import React, { useState, useEffect } from 'react';
import { userManagementService } from '../lib/supabase';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiActivity, FiUser, FiClock, FiInfo } = FiIcons;

const AdminActions = () => {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadActions();
  }, []);

  const loadActions = async () => {
    try {
      setLoading(true);
      const { data, error } = await userManagementService.getAdminActions(100);
      
      if (error) {
        throw error;
      }
      
      setActions(data || []);
    } catch (error) {
      console.error('Fehler beim Laden der Admin-Aktionen:', error);
      setError('Fehler beim Laden der Admin-Aktionen');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getActionIcon = (actionType) => {
    switch (actionType) {
      case 'toggle_user_status':
        return FiUser;
      case 'change_user_role':
        return FiUser;
      case 'delete_user':
        return FiUser;
      default:
        return FiActivity;
    }
  };

  const getActionColor = (actionType) => {
    switch (actionType) {
      case 'toggle_user_status':
        return 'text-blue-600 bg-blue-50';
      case 'change_user_role':
        return 'text-purple-600 bg-purple-50';
      case 'delete_user':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getActionLabel = (actionType) => {
    switch (actionType) {
      case 'toggle_user_status':
        return 'Status geändert';
      case 'change_user_role':
        return 'Rolle geändert';
      case 'delete_user':
        return 'Benutzer gelöscht';
      default:
        return actionType;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Lade Admin-Aktionen...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <SafeIcon icon={FiActivity} className="h-6 w-6 mr-2" />
          Admin-Aktionen
        </h2>
        <div className="text-sm text-gray-600">
          {actions.length} Aktionen
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Aktionen-Liste */}
      <div className="bg-white border border-gray-200 rounded-lg">
        {actions.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {actions.map((action) => (
              <div key={action.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start space-x-4">
                  {/* Icon */}
                  <div className={`flex-shrink-0 p-2 rounded-lg ${getActionColor(action.action_type)}`}>
                    <SafeIcon 
                      icon={getActionIcon(action.action_type)} 
                      className="h-5 w-5"
                    />
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          {getActionLabel(action.action_type)}
                        </span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {action.action_type}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <SafeIcon icon={FiClock} className="h-4 w-4 mr-1" />
                        {formatDate(action.created_at)}
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-2">
                      <strong>Administrator:</strong> {action.admin?.full_name || 'Unbekannt'} ({action.admin?.email || 'Keine E-Mail'})
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-2">
                      <strong>Ziel-Benutzer:</strong> {action.target_user?.full_name || 'Unbekannt'} ({action.target_user?.email || 'Keine E-Mail'})
                    </div>
                    
                    {action.description && (
                      <div className="flex items-start text-sm text-gray-600">
                        <SafeIcon icon={FiInfo} className="h-4 w-4 mr-1 mt-0.5 flex-shrink-0" />
                        <span>{action.description}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <SafeIcon icon={FiActivity} className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Admin-Aktionen</h3>
            <p className="text-gray-500">
              Es wurden noch keine Admin-Aktionen durchgeführt.
            </p>
          </div>
        )}
      </div>

      {/* Info-Box */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <SafeIcon icon={FiInfo} className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Über Admin-Aktionen</p>
            <p>
              Hier werden alle administrativen Aktionen protokolliert, die von Administratoren 
              durchgeführt werden. Dies umfasst Änderungen an Benutzerrollen, Status-Updates 
              und andere wichtige Verwaltungsaktivitäten.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminActions;