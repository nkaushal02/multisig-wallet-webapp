import React from 'react';

export const EmptyState = ({ 
  icon: Icon,
  title, 
  description, 
  action,
  actionLabel = "Get Started"
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-12 h-12 text-gray-400" />
      </div>
      
      <h3 className="text-xl font-semibold text-white mb-2">
        {title}
      </h3>
      
      <p className="text-gray-400 mb-6 max-w-md">
        {description}
      </p>
      
      {action && (
        <button
          onClick={action}
          className="px-6 py-3 bg-gradient-to-r from-[#43AA0B] to-[#2E7D06] text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};