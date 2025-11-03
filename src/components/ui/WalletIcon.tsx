import React from 'react';

export const WalletIcon = ({ type, className = "w-12 h-12", showImage = true }) => {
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
      <div className={`${baseClasses} bg-gradient-to-br shadow-lg`}>
        <img 
          src={logoPath} 
          alt={`${type} wallet`}
          className="w-full h-full object-contain"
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
};