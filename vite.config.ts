import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' để đưa lên bất kỳ đường dẫn nào (Cloudflare Pages, GitHub Pages, thư mục con) đều chạy.
export default defineConfig({ plugins: [react()], base: './' });
