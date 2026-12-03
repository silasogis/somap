<template>
  <footer class="border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 py-8">
    <div class="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
      <div class="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
        <span class="font-semibold text-gray-700 dark:text-gray-300">Raio-X do Ponto</span>
        <span aria-hidden="true">·</span>
        <span>Curitiba e Região Metropolitana</span>
      </div>

      <nav aria-label="Links do rodapé" class="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <RouterLink
          :to="{ name: 'raio-x-termos' }"
          class="hover:text-gray-900 dark:hover:text-gray-200 underline-offset-2 hover:underline transition-colors"
        >
          Termos de uso
        </RouterLink>
        <RouterLink
          :to="{ name: 'raio-x-privacidade' }"
          class="hover:text-gray-900 dark:hover:text-gray-200 underline-offset-2 hover:underline transition-colors"
        >
          Política de privacidade
        </RouterLink>
        <a
          href="https://silasogis.github.io/sogis-page/pt"
          target="_blank"
          rel="noopener noreferrer"
          class="hover:text-gray-900 dark:hover:text-gray-200 underline-offset-2 hover:underline transition-colors"
        >
          Conhecer o SOMAP
        </a>
      </nav>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>
