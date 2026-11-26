/** Màu dùng tên theo vai trò (token), giá trị nằm trong src/index.css cho cả nền sáng và nền tối. */
const tok = (name) => `rgb(var(--${name}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        bg: tok('bg'), fg: tok('fg'), card: tok('card'), muted: tok('muted'), 'muted-fg': tok('muted-fg'),
        border: tok('border'), primary: tok('primary'), 'on-primary': tok('on-primary'), link: tok('link'),
        accent: tok('accent'), ring: tok('ring'), danger: tok('danger'), good: tok('good'), warn: tok('warn'),
      },
      fontFamily: {
        heading: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        sans: ['"Noto Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { prose: '72ch' },
    },
  },
  plugins: [],
};
