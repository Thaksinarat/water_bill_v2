export default [
  {
    path: '/',
    component: () => import('../layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('../pages/HomePage.vue'), meta: { title: 'จดเลขมิเตอร์' } },
      { path: 'read/:houseId', component: () => import('../pages/ReadingPage.vue'), meta: { title: 'ใส่เลขมิเตอร์', back: '/' } },
      { path: 'report', component: () => import('../pages/ReportPage.vue'), meta: { title: 'สรุปรายงาน' } },
      { path: 'houses', component: () => import('../pages/HousesPage.vue'), meta: { title: 'รายชื่อบ้าน' } },
      { path: 'settings', component: () => import('../pages/SettingsPage.vue'), meta: { title: 'ตั้งค่า' } },
    ],
  },
  { path: '/:catchAll(.*)*', redirect: '/' },
]
