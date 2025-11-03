import React from 'react';
import { Plus } from 'lucide-react';

export const MobileFloatingActionButton = ({ onClick, ariaLabel = "Add new item" }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 right-4 w-14 h-14 bg-[#00ffa3] hover:bg-[#378F09] text-white rounded-full shadow-lg flex items-center justify-center z-30 sm:hidden transition-all transform active:scale-95"
      aria-label={ariaLabel}
    >
      <Plus className="w-6 h-6" />
    </button>
  );
};