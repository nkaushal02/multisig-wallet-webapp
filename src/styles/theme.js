export const theme = {
  colors: {
    primary: {
      main: '#43AA0B',
      hover: '#378F09',
      light: '#8FD460',
      dark: '#2E7D07',
      background: 'rgba(67, 170, 11, 0.2)',
      border: 'rgba(67, 170, 11, 0.3)',
    },
    secondary: {
      purple: '#8B5CF6',
      blue: '#3B82F6',
      orange: '#F97316',
      red: '#EF4444',
      yellow: '#EAB308',
    },
    background: {
      primary: 'from-slate-900 via-green-900 to-slate-900',
      card: 'bg-slate-800/50',
      modal: 'bg-slate-800',
      input: 'bg-slate-700',
    },
    text: {
      primary: 'text-white',
      secondary: 'text-gray-400',
      muted: 'text-gray-500',
    },
    border: {
      primary: 'border-slate-700',
      secondary: 'border-slate-600',
      input: 'border-slate-600',
    }
  },
  
  components: {
    button: {
      primary: `
        text-white rounded-lg transition font-medium
        bg-[#43AA0B] hover:bg-[#378F09]
      `,
      secondary: `
        bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition
      `,
      danger: `
        bg-red-600 hover:bg-red-700 text-white rounded-lg transition
      `
    },
    
    card: `
      bg-slate-800/50 p-6 rounded-xl border border-slate-700
    `,
    
    modal: `
      fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50
    `,
    
    input: `
      w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg 
      text-white focus:outline-none focus:border-[#43AA0B]
    `
  }
};