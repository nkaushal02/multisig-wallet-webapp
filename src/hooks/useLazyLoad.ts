import { useState, useEffect } from 'react';

export const useLazyLoad = (loadFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await loadFunction();
        
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load data');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, dependencies);

  const reload = () => {
    setData(null);
    setLoading(true);
    setError(null);
  };

  return { data, loading, error, reload };
};

export const useSequentialLoad = (loadFunctions, delay = 500) => {
  const [loadedItems, setLoadedItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let isMounted = true;
    let timeoutId;

    const loadNext = async () => {
      if (currentIndex >= loadFunctions.length) {
        setLoading(false);
        return;
      }

      try {
        const result = await loadFunctions[currentIndex].load();
        
        if (isMounted) {
          setLoadedItems(prev => [
            ...prev,
            {
              id: loadFunctions[currentIndex].id,
              data: result,
              loaded: true
            }
          ]);

          timeoutId = setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
          }, delay);
        }
      } catch (error) {
        if (isMounted) {
          setErrors(prev => ({
            ...prev,
            [loadFunctions[currentIndex].id]: error.message
          }));
          
          // Continue with next item even if current fails
          timeoutId = setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
          }, delay);
        }
      }
    };

    loadNext();

    return () => {
      isMounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [currentIndex, loadFunctions, delay]);

  const getItemById = (id) => {
    return loadedItems.find(item => item.id === id);
  };

  const isLoaded = (id) => {
    return loadedItems.some(item => item.id === id);
  };

  const getError = (id) => {
    return errors[id];
  };

  return {
    loadedItems,
    loading,
    errors,
    getItemById,
    isLoaded,
    getError,
    totalItems: loadFunctions.length,
    loadedCount: loadedItems.length
  };
};