<script setup lang="ts">
import BaseToast from '~/components/base/BaseToast.vue';
import { useSiteSettings } from '~/composables/useSiteSettings';

const { siteLogo } = useSiteSettings();
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-brand-vanilla via-brand-pink-pastel/20 to-brand-vanilla flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
      <!-- Logo Cocholatte -->
      <div class="mx-auto w-20 h-20 rounded-full bg-brand-pink p-1.5 shadow-soft overflow-hidden mb-4 flex items-center justify-center">
        <img :src="siteLogo" alt="Cocholatte Repostero" class="w-full h-full object-contain" />
      </div>
      <h2 class="font-serif text-3xl font-bold tracking-tight text-brand-chocolate">
        Cocholatte Repostero
      </h2>
      <p class="mt-1 text-xs uppercase tracking-widest text-brand-pink font-semibold">
        Panel de Administración
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
      <div class="bg-white py-8 px-6 shadow-modal rounded-4xl sm:px-10 border border-brand-pink-pastel/60">
        <slot />
      </div>
    </div>

    <BaseToast />
  </div>
</template>
