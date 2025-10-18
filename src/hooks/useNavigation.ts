import { useState } from 'react';

export const useNavigation = (initialPage = 'home') => {
  const [currentPage, setCurrentPage] = useState(initialPage);

  const navigate = (page) => {
    setCurrentPage(page);
  };

  const goHome = () => {
    setCurrentPage('home');
  };

  return {
    currentPage,
    navigate,
    goHome,
    isHome: currentPage === 'home'
  };
};