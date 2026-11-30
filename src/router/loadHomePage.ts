export const loadHomePage = () => import('~/pages/public/HomePage').then((m) => ({ default: m.HomePage }))
