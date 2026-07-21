import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        saffron: { DEFAULT:'#F6A84B', dark:'#E07A00', light:'#FFF5E6' },
        navy:    { DEFAULT:'#000080', soft:'#4A5C8A', light:'#E8EAF6' },
        green:   { DEFAULT:'#138808', dark:'#0C6606', light:'#EAF5E8' },
      },
      fontFamily: {
        hindi: ['Noto Sans Devanagari', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
