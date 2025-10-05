import React from 'react';

interface ConnectionStatusProps {
  isConnected: boolean;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ 
  isConnected 
}) => {
  return (
    <div className={`p-2 rounded text-sm ${
      isConnected 
        ? 'bg-green-50 text-green-700' 
        : 'bg-yellow-50 text-yellow-700'
    }`}>
      {isConnected 
        ? 'Connected to Supabase' 
        : 'Supabase not connected — showing local data or nothing'}
    </div>
  );
};
