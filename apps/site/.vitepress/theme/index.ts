import type { Theme } from 'vitepress';
import '@fontsource/young-serif/400.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/400-italic.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/ibm-plex-sans-condensed/400.css';
import '@fontsource/ibm-plex-sans-condensed/500.css';
import '@fontsource/ibm-plex-sans-condensed/600.css';
import './styles/base.css';
import './styles/caderno.css';
import Layout from './Layout.vue';

export default {
  Layout,
} satisfies Theme;
