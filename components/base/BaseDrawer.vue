<script setup lang="ts">
import { watch, onMounted, onUnmounted } from 'vue';

interface Props {
  modelValue: boolean;
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
}>();

const close = () => {
  emit('update:modelValue', false);
  emit('close');
};

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.modelValue) {
    close();
  }
};

watch(
  () => props.modelValue,
  (val) => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = val ? 'hidden' : '';
    }
  }
);

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeydown);
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown);
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 bg-brand-chocolate/40 backdrop-blur-sm"
        @click.self="close"
      >
        <!-- En Desktop: panel lateral derecho. En Móvil: drawer desde abajo -->
        <Transition
          enter-active-class="transition-transform duration-300 ease-out"
          enter-from-class="translate-y-full md:translate-y-0 md:translate-x-full"
          enter-to-class="translate-y-0 md:translate-x-0"
          leave-active-class="transition-transform duration-200 ease-in"
          leave-from-class="translate-y-0 md:translate-x-0"
          leave-to-class="translate-y-full md:translate-y-0 md:translate-x-full"
        >
          <div
            v-if="modelValue"
            class="fixed bottom-0 left-0 right-0 max-h-[92vh] md:max-h-full md:top-0 md:bottom-0 md:right-0 md:left-auto md:w-[480px] bg-white rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none shadow-modal border-t md:border-l md:border-t-0 border-brand-pink-pastel/50 flex flex-col overflow-hidden text-brand-chocolate"
          >
            <!-- Handle visual para móvil -->
            <div class="md:hidden flex justify-center pt-3 pb-1">
              <div class="h-1.5 w-12 rounded-full bg-stone-300"></div>
            </div>

            <!-- Header -->
            <div class="flex items-center justify-between border-b border-stone-100 px-6 py-4 gap-2">
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <slot name="title">
                  <h3 class="font-serif text-xl font-bold text-brand-chocolate truncate">
                    {{ title }}
                  </h3>
                </slot>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <slot name="header-actions" />
                <button
                  @click="close"
                  class="rounded-full p-2 text-stone-400 hover:bg-brand-pink-pastel/50 hover:text-brand-chocolate transition-colors"
                  aria-label="Cerrar"
                >
                  <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Scrollable Content -->
            <div class="flex-1 overflow-y-auto p-6">
              <slot />
            </div>

            <!-- Footer (optional) -->
            <div v-if="$slots.footer" class="border-t border-stone-100 bg-brand-vanilla/40 px-6 py-4">
              <slot name="footer" />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
