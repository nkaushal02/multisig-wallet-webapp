import React from 'react';

export const LazyLoader = ({ 
  loading, 
  error, 
  children, 
  skeleton = null,
  errorComponent = null,
  className = "",
  fadeIn = true 
}) => {
  if (loading) {
    return skeleton || <DefaultSkeleton className={className} />;
  }

  if (error) {
    return errorComponent || <DefaultError error={error} className={className} />;
  }

  return (
    <div className={`${fadeIn ? 'lazy-fade-in' : ''} ${className}`}>
      {children}
    </div>
  );
};

export const DefaultSkeleton = ({ className = "" }) => (
  <div className={`animate-pulse ${className}`}>
    <div className="bg-slate-700 rounded-lg h-20 w-full"></div>
  </div>
);

export const CardSkeleton = ({ className = "" }) => (
  <div className={`card animate-pulse ${className}`}>
    <div className="flex items-center gap-3 mb-4">
      <div className="w-6 h-6 bg-slate-600 rounded"></div>
      <div className="h-4 bg-slate-600 rounded w-20"></div>
    </div>
    <div className="h-8 bg-slate-600 rounded w-24 mb-2"></div>
    <div className="h-4 bg-slate-600 rounded w-16"></div>
  </div>
);

export const ListSkeleton = ({ items = 3, className = "" }) => (
  <div className={`space-y-3 ${className}`}>
    {Array(items).fill(0).map((_, i) => (
      <div key={i} className="animate-pulse">
        <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 bg-slate-600 rounded"></div>
            <div>
              <div className="h-4 bg-slate-600 rounded w-32 mb-1"></div>
              <div className="h-3 bg-slate-600 rounded w-20"></div>
            </div>
          </div>
          <div className="h-4 bg-slate-600 rounded w-16"></div>
        </div>
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 4, className = "" }) => (
  <div className={`animate-pulse ${className}`}>
    <div className="overflow-hidden rounded-lg border border-slate-700">
      <table className="w-full">
        <thead className="bg-slate-800">
          <tr>
            {Array(cols).fill(0).map((_, i) => (
              <th key={i} className="p-4">
                <div className="h-4 bg-slate-600 rounded w-full"></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array(rows).fill(0).map((_, rowIndex) => (
            <tr key={rowIndex} className="border-t border-slate-700">
              {Array(cols).fill(0).map((_, colIndex) => (
                <td key={colIndex} className="p-4">
                  <div className="h-4 bg-slate-600 rounded w-full"></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const DefaultError = ({ error, className = "" }) => (
  <div className={`card text-center ${className}`}>
    <div className="text-red-400 mb-2">⚠️ Failed to load</div>
    <div className="text-sm text-gray-400">{error}</div>
  </div>
);

export const ProgressiveLoader = ({ 
  items = [], 
  renderItem, 
  skeleton = DefaultSkeleton,
  className = "",
  staggerDelay = 100 
}) => {
  return (
    <div className={className}>
      {items.map((item, index) => (
        <div 
          key={item.id || index}
          className="lazy-stagger"
          style={{ animationDelay: `${index * staggerDelay}ms` }}
        >
          {item.loaded ? (
            renderItem(item.data, index)
          ) : (
            React.createElement(skeleton, { key: `skeleton-${index}` })
          )}
        </div>
      ))}
    </div>
  );
};