import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingState = ({ 
  title = "Loading...", 
  description = "Please wait while we fetch your data."
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center mb-6">
        <Loader2 className="w-12 h-12 text-[#43AA0B] animate-spin" />
      </div>
      
      <h3 className="text-xl font-semibold text-white mb-2">
        {title}
      </h3>
      
      <p className="text-gray-400 max-w-md">
        {description}
      </p>
    </div>
  );
};