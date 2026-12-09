<script setup lang="ts">
import { useData } from 'vitepress';
import Palco from './components/Palco.vue';
import Caderno from './components/Caderno.vue';
import ForaDeCena from './components/ForaDeCena.vue';

const { page, frontmatter } = useData();
</script>

<template>
  <ForaDeCena v-if="page.isNotFound" />
  <Palco v-else-if="frontmatter.layout === 'palco'" />
  <Caderno v-else />
</template>
