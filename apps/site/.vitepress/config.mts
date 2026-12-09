import { defineConfig } from 'vitepress';

/*
 * O site do Macbeth: a página do projeto (o palco, em Coxia) e o manual (o
 * caderno de direção, em Papel). Tema próprio, em .vitepress/theme.
 */
export default defineConfig({
  base: '/macbeth/',
  cleanUrls: true,
  appearance: false,
  title: 'Macbeth',
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/macbeth/luz.svg' }],
    ['meta', { name: 'theme-color', content: '#08090d' }],
  ],
  locales: {
    root: {
      label: 'Português',
      lang: 'pt-BR',
      description: 'Editor de texto feito para o teatro: escrever, dirigir e ensaiar a peça a partir do mesmo arquivo.',
    },
    en: {
      label: 'English',
      lang: 'en',
      link: '/en/',
      description: 'A text editor made for the theatre: write, direct and rehearse a play from the same file.',
    },
    es: {
      label: 'Español',
      lang: 'es',
      link: '/es/',
      description: 'Editor de texto hecho para el teatro: escribir, dirigir y ensayar la obra desde el mismo archivo.',
    },
  },
});
