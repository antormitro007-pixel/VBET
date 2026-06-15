/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./mobile/**/*.html",
    "./mobile/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#281a70',
          dark: '#1e1354',
        },
        secondary: {
          DEFAULT: '#ffd259',
          light: '#ffe082',
        },
        surface: {
          DEFAULT: '#363285',
          input: '#444796',
          nav: '#393485',
          body: '#0f121d',
        },
        success: '#40d0cb',
        danger: '#ff5959',
        warning: '#ffd259',
        info: '#00b5ff',
      },
      fontFamily: {
        sans: ['Inter', 'Jost', 'Outfit', 'sans-serif'],
      },
      aspectRatio: {
        'portrait-card': '25/33',
        'horizontal-card': '30/13',
      },
      borderRadius: {
        'mobile-card': '1.0666666667vw',
      },
      zIndex: {
        'preloader': '9999999',
        'loader-box': '9004',
        'loader-mask': '9003',
        'menu-drawer': '9000',
        'menu-mask': '8000',
        'header-bar': '6000',
      }
    },
  },
  plugins: [],
}
