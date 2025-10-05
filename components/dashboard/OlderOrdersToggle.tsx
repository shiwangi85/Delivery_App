import React from 'react';

interface OlderOrdersToggleProps {
  showOlder: boolean;
  onToggle: () => void;
}

export const OlderOrdersToggle: React.FC<OlderOrdersToggleProps> = ({ 
  showOlder, 
  onToggle 
}) => {
  return (
    <div className="p-2 bg-yellow-50 rounded flex items-center justify-between">
      <div className="text-sm text-yellow-800">
        No recent pending orders (last 2 days).
      </div>
      <button 
        onClick={onToggle} 
        className="text-sm underline text-yellow-800"
      >
        {showOlder ? 'Hide older pending' : 'Show older pending'}
      </button>
    </div>
  );
};