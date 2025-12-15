module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#3B82F6',
          DEFAULT: '#1A2D9D',
          dark: '#1A2D9D',
        },
        secondary: {
          light: '#5EEAD4',
          DEFAULT: '#14B8A6',
          dark: '#0D9488',
        },
        accent: {
          light: '#FB923C',
          DEFAULT: '#F97316',
          dark: '#EA580C',
        },
        background: '#F3F4F6',
        'text-primary': '#2D3748',
        'text-secondary': '#4A5568',
      },
      backgroundImage: {
        'medical-background': "url('/public/background-medical.jpg')",
      },
    },
  },
  plugins: [],
}
