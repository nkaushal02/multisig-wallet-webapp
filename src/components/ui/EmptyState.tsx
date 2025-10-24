import React from 'react';

export const EmptyState = ({ 
  icon: Icon,
  title, 
  description, 
  action,
  actionLabel = "Get Started"
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-8 sm:py-12 px-4 sm:px-6 text-center">
      <div className="w-12 h-12 sm:w-24 sm:h-24 bg-slate-700 rounded-full flex items-center justify-center mb-3 sm:mb-6 empty-state-icon">
        <Icon className="w-6 h-6 sm:w-12 sm:h-12 text-gray-400" />
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
        {title}
      </h3>

      <p className="text-gray-400 mb-4 sm:mb-6 max-w-xs sm:max-w-md text-sm sm:text-base">
        {description}
      </p>

      {action && (
        <button
          onClick={action}
          className="px-4 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-[#43AA0B] to-[#2E7D06] text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 text-base sm:text-lg"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};