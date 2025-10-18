import React from 'react';

export const WalletIcon = ({ type, className = "w-8 h-8", showImage = true }) => {
  const baseClasses = `${className} rounded-lg flex items-center justify-center overflow-hidden`;
  
  // Get the logo path for each wallet type
  const getLogoPath = (walletType) => {
    switch (walletType) {
      case 'starkey':
        return '/starkey-logo.png';
      case 'ribbit':
        return '/ribbit-logo.jpg';
      default:
        return null;
    }
  };

  const logoPath = getLogoPath(type);

  // If showImage is true and we have a logo, try to display it with fallback
  if (showImage && logoPath) {
    return (
      <div className={`${baseClasses} bg-gradient-to-br ${
        type === 'starkey' 
          ? 'from-[#43AA0B] to-[#2E7D07]' 
          : type === 'ribbit'
          ? 'from-[#0891b2] to-[#0e7490]'
          : 'from-gray-600 to-gray-700'
      } shadow-lg`}>
        <img 
          src={logoPath} 
          alt={`${type} wallet`}
          className="w-full h-full object-contain p-0.5"
          onError={(e) => {
            // Hide image on error and show fallback
            const target = e.target as HTMLImageElement;
            const nextElement = target.nextElementSibling as HTMLElement;
            target.style.display = 'none';
            if (nextElement) {
              nextElement.style.display = 'block';
            }
          }}
        />
        <span className={`hidden text-white font-bold ${
          className.includes('w-4') || className.includes('w-5') ? 'text-xs' : 'text-xl'
        }`}>
          {type === 'starkey' ? '⭐' : type === 'ribbit' ? '🐸' : '💼'}
        </span>
      </div>
    );
  }

  // Fallback to gradient icons with emojis
  switch (type) {
    case 'starkey':
      return (
        <div className={`${baseClasses} bg-gradient-to-br from-[#43AA0B] to-[#2E7D07] shadow-lg text-white font-bold`}>
          <span className={className.includes('w-4') || className.includes('w-5') ? 'text-xs' : 'text-xl'}>⭐</span>
        </div>
      );
    case 'ribbit':
      return (
        <div className={`${baseClasses} bg-gradient-to-br from-[#0891b2] to-[#0e7490] shadow-lg text-white font-bold`}>
          <span className={className.includes('w-4') || className.includes('w-5') ? 'text-xs' : 'text-xl'}>🐸</span>
        </div>
      );
    default:
      return (
        <div className={`${baseClasses} bg-gradient-to-br from-gray-600 to-gray-700 shadow-lg text-white font-bold`}>
          <span className={className.includes('w-4') || className.includes('w-5') ? 'text-sm' : 'text-lg'}>💼</span>
        </div>
      );
  }
};