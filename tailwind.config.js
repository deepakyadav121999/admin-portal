/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      colors: {
        primary: '#3b82f6',
        'stroke': '#e2e8f0',
        'stroke-dark': '#374151',
        'dark-2': '#1f2937',
        'dark-3': '#111827',
        'dark-4': '#6b7280',
        'dark-6': '#9ca3af',
        'gray-2': '#f3f4f6',
        'gray-5': '#6b7280',
      }
    },
  },
  plugins: [],
  darkMode: 'class',
}
