import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  css: ['app.css'],
  extras: ['roboto-font', 'material-icons'],
  build: {
    vueRouterMode: 'hash', // ใช้ hash เพื่อให้วางบนโฮสต์ฟรีได้โดยไม่ต้องตั้งค่าเพิ่ม
  },
  devServer: { open: true },
  framework: {
    lang: 'th',
    config: { notify: { position: 'top', timeout: 2200 } },
    plugins: ['Notify', 'Dialog'],
  },
  pwa: {
    workboxMode: 'GenerateSW',
    extendPWAGenerateSWOptions (cfg) {
      // ต้องเก็บไฟล์ .wasm (ตัว SQLite) ไว้ใช้ตอนไม่มีอินเทอร์เน็ตด้วย
      cfg.globPatterns = ['**/*.{js,css,html,ico,png,svg,woff,woff2,wasm}']
    },
  },
}))
