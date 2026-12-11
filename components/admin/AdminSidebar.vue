<script setup lang="ts">
import { useRoute } from 'vue-router';
import { Wheat, BookOpen, ChartNoAxesCombined, Calculator } from 'lucide-vue-next';
import { useSiteSettings } from '~/composables/useSiteSettings';

interface Props {
  isOpen: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const route = useRoute();
const { siteLogo } = useSiteSettings();

const links = [
  { label: 'Inicio', path: '/admin', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { label: 'Mis Productos', path: '/admin/productos', icon: 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' },
  { label: 'Categorías', path: '/admin/categorias', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
  { label: 'Mi Sitio Web', path: '/admin/contenido', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
  { label: 'Configuración', path: '/admin/configuracion', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
];

const costLinks = [
  { label: 'Materias primas', path: '/admin/costos/materias-primas', icon: Wheat },
  { label: 'Recetas y costos', path: '/admin/costos/recetas', icon: BookOpen },
  { label: 'Rentabilidad', path: '/admin/costos/rentabilidad', icon: ChartNoAxesCombined },
  { label: 'Configuración de costos', path: '/admin/costos/configuracion', icon: Calculator },
];

const isActive = (path: string) => {
  if (path === '/admin') {
    return route.path === '/admin';
  }
  return route.path.startsWith(path);
};
</script>

<template>
  <div>
    <!-- Backdrop en móvil -->
    <div
      v-if="isOpen"
      class="fixed inset-0 z-40 bg-brand-chocolate/40 backdrop-blur-xs lg:hidden"
      @click="emit('close')"
    ></div>

    <!-- Sidebar contenedor -->
    <aside
      class="fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-stone-200 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0"
      :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="flex-1 overflow-y-auto">
        <!-- Logo Header -->
        <div class="h-20 flex items-center gap-3 px-6 border-b border-stone-100">
          <div class="w-10 h-10 rounded-full bg-brand-pink p-1 overflow-hidden shadow-soft flex items-center justify-center">
            <img :src="siteLogo" alt="Cocholatte" class="w-full h-full object-contain" />
          </div>
          <div>
            <h2 class="font-serif text-lg font-bold text-brand-chocolate">Cocholatte</h2>
            <span class="text-[10px] uppercase tracking-wider text-brand-pink font-semibold">Administración</span>
          </div>
        </div>

        <!-- Navegación -->
        <nav class="p-4 space-y-1 text-left">
          <NuxtLink
            v-for="item in links"
            :key="item.path"
            :to="item.path"
            @click="emit('close')"
            class="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors"
            :class="[
              isActive(item.path)
                ? 'bg-brand-pink text-white shadow-soft'
                : 'text-stone-600 hover:bg-brand-pink-pastel/50 hover:text-brand-chocolate'
            ]"
          >
            <svg class="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
            </svg>
            <span>{{ item.label }}</span>
          </NuxtLink>

          <!-- Grupo: Gestión de costos -->
          <div class="pt-4 mt-4 border-t border-stone-100">
            <p class="px-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-stone-400">
              Gestión de costos
            </p>
            <NuxtLink
              v-for="item in costLinks"
              :key="item.path"
              :to="item.path"
              @click="emit('close')"
              class="flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors"
              :class="[
                isActive(item.path)
                  ? 'bg-brand-pink text-white shadow-soft'
                  : 'text-stone-600 hover:bg-brand-pink-pastel/50 hover:text-brand-chocolate'
              ]"
            >
              <component :is="item.icon" :size="18" :stroke-width="1.8" class="shrink-0" />
              <span>{{ item.label }}</span>
            </NuxtLink>
          </div>
        </nav>
      </div>

      <!-- Pie de Sidebar -->
      <div class="p-4 border-t border-stone-100 text-left">
        <div class="rounded-2xl bg-brand-vanilla p-3 text-xs text-stone-500">
          <p class="font-medium text-brand-chocolate">Cocholatte v1.0</p>
          <p class="text-[11px] text-stone-400 mt-0.5">Repostería Artesanal</p>
        </div>
      </div>
    </aside>
  </div>
</template>
