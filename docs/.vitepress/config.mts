import { defineConfig } from 'vitepress'

const repo = 'https://github.com/hamdiwanis/ngx-app-tour'

export default defineConfig({
  title: 'ngx-app-tour',
  description: 'Product tours for Angular: spotlight, smart popovers and interactive steps, with zero dependencies.',
  base: '/ngx-app-tour/',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md', 'REVIEW.md', 'concepts/**', 'logo/**'],
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/ngx-app-tour/logo.png' }],
    ['meta', { name: 'theme-color', content: '#037a33' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'ngx-app-tour: product tours for Angular' }],
    ['meta', { property: 'og:description', content: 'Spotlight any element, guide users step by step, and wait for them to act. Zero dependencies.' }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: 'Guide', link: '/getting-started', activeMatch: '^/(getting-started|installation|guide/)' },
      { text: 'Reference', link: '/reference/tour-service', activeMatch: '^/reference/' },
      { text: 'Playground', link: 'https://hamdiwanis.github.io/ngx-app-tour/demo/' },
      {
        text: 'v2.0.0',
        items: [
          { text: 'Changelog', link: '/project/changelog' },
          { text: 'Upgrading from 1.x', link: '/project/migration' },
          { text: 'npm', link: 'https://www.npmjs.com/package/ngx-app-tour' },
        ],
      },
    ],
    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Getting started', link: '/getting-started' },
        ],
      },
      {
        text: 'Guide',
        items: [
          { text: 'Targets', link: '/guide/targets' },
          { text: 'Placement', link: '/guide/placement' },
          { text: 'Interactive steps', link: '/guide/interactive' },
          { text: 'Routes and hooks', link: '/guide/routes-and-hooks' },
          { text: 'Templates', link: '/guide/templates' },
          { text: 'Theming', link: '/guide/theming' },
          { text: 'Translations and RTL', link: '/guide/i18n-rtl' },
          { text: 'Show once', link: '/guide/show-once' },
          { text: 'Events and signals', link: '/guide/events' },
          { text: 'Keyboard and accessibility', link: '/guide/accessibility' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'TourService', link: '/reference/tour-service' },
          { text: 'Tour options', link: '/reference/tour-options' },
          { text: 'Step options', link: '/reference/step-options' },
        ],
      },
      {
        text: 'Project',
        items: [
          { text: 'Upgrading from 1.x', link: '/project/migration' },
          { text: 'Contributing', link: '/project/contributing' },
          { text: 'Security', link: '/project/security' },
          { text: 'Changelog', link: '/project/changelog' },
        ],
      },
    ],
    outline: { level: [2, 3], label: 'On this page' },
    search: { provider: 'local' },
    socialLinks: [
      { icon: 'github', link: repo },
      { icon: 'npm', link: 'https://www.npmjs.com/package/ngx-app-tour' },
    ],
    editLink: {
      pattern: `${repo}/edit/master/docs/:path`,
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Hamdi Wanis',
    },
  },
})
