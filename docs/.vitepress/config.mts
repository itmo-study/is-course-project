import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'ru-RU',
  title: 'Конструктор билдов DBD',
  description: 'Курсовой проект по информационным системам для игроков Dead by Daylight',
  themeConfig: {
    nav: [
      { text: 'О проекте', link: '/' },
      { text: 'REST API', link: '/api' },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/itmo-study/is-course-project' },
    ],
    outline: { label: 'На этой странице' },
    returnToTopLabel: 'Наверх',
    sidebarMenuLabel: 'Меню',
    darkModeSwitchLabel: 'Тема',
  },
})
