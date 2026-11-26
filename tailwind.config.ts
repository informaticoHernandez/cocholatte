import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './app/**/*.{vue,js,ts,jsx,tsx}',
    './components/**/*.{vue,js,ts,jsx,tsx}',
    './layouts/**/*.{vue,js,ts,jsx,tsx}',
    './pages/**/*.{vue,js,ts,jsx,tsx}',
    './plugins/**/*.{js,ts}',
    './app.vue',
    './error.vue'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: '#F274AB', // Rosa principal extraído del logo
          'pink-pastel': '#FCE4EF', // Fondo suave y acentos delicados
          'pink-light': '#F9BDD5', // Rosa secundario
          'pink-dark': '#D84C8A', // Hover y contrastes de acento
          vanilla: '#FFF8F2', // Fondo general cálido crema
          'vanilla-dark': '#F5ECE3', // Bordes sutiles y tarjetas secundarias
          chocolate: '#49302A', // Texto principal y contrastes premium
          'chocolate-light': '#6E4E45', // Textos secundarios
          'chocolate-dark': '#2B1B17',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Poppins"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(242, 116, 171, 0.12)',
        'soft-hover': '0 8px 30px -4px rgba(242, 116, 171, 0.22)',
        'card': '0 2px 12px 0 rgba(73, 48, 42, 0.05)',
        'modal': '0 20px 45px -10px rgba(73, 48, 42, 0.18)',
      },
      borderRadius: {
        '4xl': '2rem',
      }
    }
  },
  plugins: []
}
