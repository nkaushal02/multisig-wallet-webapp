export const theme = {
  colors: {
    primary: {
      main: '#00ffa3',
      hover: '#00d68f',
      light: '#b2bac6',
      dark: '#0a0d12',
      background: 'rgba(0,255,163,0.08)',
      border: 'rgba(0,255,163,0.3)',
    },
    secondary: {
      purple: '#8B5CF6',
      blue: '#3B82F6',
      orange: '#F97316',
      red: '#EF4444',
      yellow: '#EAB308',
    },
    background: {
      primary: 'linear-gradient(135deg, #0a0d12 0%, #10151c 100%)',
      card: 'rgba(16,21,28,0.85)',
      modal: '#10151c',
      input: '#23272f',
    },
    text: {
      primary: '#f3f6fa',
      secondary: '#b2bac6',
      muted: '#7e8a9a',
    },
    border: {
      primary: '#23272f',
      secondary: '#1a1d22',
      input: '#23272f',
    }
  },
  components: {
    button: {
      primary: `
        text-[#0a0d12] rounded-lg transition
        bg-gradient-to-r from-[#00ffa3] to-[#00d68f] hover:from-[#00d68f] hover:to-[#00ffa3]
      `,
      secondary: `
        bg-transparent border border-[#00ffa3] text-[#e0e6ed] rounded-lg transition
        hover:bg-[#00ffa3]/10
      `,
      danger: `
        bg-red-600 hover:bg-red-700 text-white rounded-lg transition
      `
    },
    card: `
      bg-[rgba(16,21,28,0.85)] p-6 rounded-xl border border-[#23272f]
    `,
    modal: `
      fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50
    `,
    input: `
      w-full px-4 py-3 bg-[#23272f] border border-[#23272f] rounded-lg 
      text-[#f3f6fa] focus:outline-none focus:border-[#00ffa3]
    `
  }
};