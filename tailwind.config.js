/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366F1', // 紫蓝，代表情绪舒缓
        secondary: '#F87171', // 情绪红，代表负面情绪
        success: '#34D399', // 治愈绿，代表回收成功
        light: '#F3F4F6', // 浅灰
        dark: '#1F2937', // 深灰
        white: '#FFFFFF', // 纯白
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}