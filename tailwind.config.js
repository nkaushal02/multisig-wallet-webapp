/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
    theme: { 
      extend: {
        screens: {
          'xs': '480px',  // Extra small devices
        },
        colors: {
          // Override Tailwind's green or add a custom accent
          green: {
            500: '#00ffa3', // Neon green accent
            600: '#00d68f', // Secondary accent
          },
          accent: {
            DEFAULT: '#00ffa3',
            2: '#00d68f',
          },
        },
        backgroundImage: {
          'accent-gradient': 'linear-gradient(90deg, #00ffa3 0%, #00d68f 100%)',
          'accent2-gradient': 'linear-gradient(90deg, #00d68f 0%, #00ffa3 100%)',
          'dark-gradient': 'linear-gradient(180deg, #10151c 0%, #0a0d12 100%)',
        },
      },
  },
  plugins: [],
}

