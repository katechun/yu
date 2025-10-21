/**** TailwindCSS config with Ant Design Vue compatibility ****/
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: 'var(--color-brand)',
          foreground: 'var(--color-brand-foreground)',
        },
      },
    },
  },
  // Avoid interfering with Ant Design Vue styles
  corePlugins: {
    preflight: false,
  },
}
