const colors = require('./src/components/ui/colors');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter'],
        'inter-medium': ['Inter'], // Will use fontWeight in style
        'inter-semibold': ['Inter'], // Will use fontWeight in style
        'inter-bold': ['Inter'], // Will use fontWeight in style
      },
      colors,
    },
  },
  plugins: [],
};
