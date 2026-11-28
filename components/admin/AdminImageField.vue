<script setup lang="ts">
import { ref, computed } from 'vue';
import { Upload, RotateCcw, Image as ImageIcon, Loader2 } from 'lucide-vue-next';
import { useSiteSettings } from '~/composables/useSiteSettings';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';

interface Props {
  modelValue?: string | null;
  defaultImage: string;
  title: string;
  description?: string;
  folder: string;
  objectFit?: 'contain' | 'cover';
  aspectRatio?: 'square' | 'video' | 'portrait' | 'circle';
  hint?: string;
  accept?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  title: 'Imagen',
  description: '',
  folder: 'content',
  objectFit: 'cover',
  aspectRatio: 'square',
  hint: 'Formatos recomendados: PNG, JPG o WebP. Máximo 5 MB.',
  accept: 'image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void;
}>();

const { uploadSiteImage } = useSiteSettings();

const fileInput = ref<HTMLInputElement | null>(null);
const isUploading = ref(false);
const errorMessage = ref('');
const isCustom = computed(() => !!props.modelValue && props.modelValue !== props.defaultImage);

const displayImage = computed(() => {
  return props.modelValue || props.defaultImage;
});

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement;
  if (target && target.src !== props.defaultImage) {
    target.src = props.defaultImage;
  }
};

const triggerFileSelect = () => {
  if (!props.disabled && !isUploading.value && fileInput.value) {
    fileInput.value.click();
  }
};

const onFileChange = async (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (!target.files || target.files.length === 0) return;

  const file = target.files[0];
  errorMessage.value = '';

  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    errorMessage.value = 'El archivo supera el tamaño máximo permitido de 5 MB.';
    target.value = '';
    return;
  }

  isUploading.value = true;
  try {
    const res = await uploadSiteImage(file, props.folder);
    if (res.success && res.url) {
      emit('update:modelValue', res.url);
    } else {
      errorMessage.value = res.error || 'Error al subir la imagen a Supabase Storage.';
    }
  } catch (err: any) {
    errorMessage.value = err.message || 'Error inesperado durante la carga.';
  } finally {
    isUploading.value = false;
    target.value = '';
  }
};

const handleRestoreDefault = () => {
  errorMessage.value = '';
  emit('update:modelValue', null);
};
</script>

<template>
  <div class="rounded-2xl border border-stone-200 bg-stone-50/60 p-5 space-y-4 text-left transition-all hover:border-brand-pink-pastel">
    <!-- Encabezado del campo -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div>
        <div class="flex items-center gap-2">
          <h3 class="font-serif text-base font-bold text-brand-chocolate">{{ title }}</h3>
          <BaseBadge :variant="isCustom ? 'pink' : 'neutral'" size="sm">
            {{ isCustom ? 'Personalizada' : 'Predeterminada' }}
          </BaseBadge>
        </div>
        <p v-if="description" class="text-xs text-stone-500 mt-0.5 leading-relaxed font-light">
          {{ description }}
        </p>
      </div>

      <!-- Acciones Rápidas -->
      <div class="flex items-center gap-2 shrink-0">
        <input
          ref="fileInput"
          type="file"
          :accept="accept"
          class="hidden"
          @change="onFileChange"
          :disabled="disabled || isUploading"
        />

        <BaseButton
          variant="outline"
          size="sm"
          :disabled="disabled || isUploading"
          @click="triggerFileSelect"
          class="inline-flex items-center gap-1.5"
        >
          <Loader2 v-if="isUploading" :size="14" class="animate-spin" />
          <Upload v-else :size="14" />
          <span>{{ isUploading ? 'Subiendo...' : 'Cambiar imagen' }}</span>
        </BaseButton>

        <BaseButton
          v-if="isCustom"
          variant="ghost"
          size="sm"
          :disabled="disabled || isUploading"
          @click="handleRestoreDefault"
          class="inline-flex items-center gap-1.5 text-stone-500 hover:text-brand-chocolate"
          title="Restaurar recurso original"
        >
          <RotateCcw :size="14" />
          <span>Restaurar</span>
        </BaseButton>
      </div>
    </div>

    <!-- Contenedor de Vista Previa -->
    <div class="flex flex-col sm:flex-row items-center gap-4 pt-1">
      <div
        class="relative overflow-hidden bg-brand-vanilla border border-brand-pink-pastel/80 shadow-soft flex items-center justify-center p-2 shrink-0 transition-transform"
        :class="[
          aspectRatio === 'circle' ? 'w-24 h-24 rounded-full' : '',
          aspectRatio === 'square' ? 'w-28 h-28 rounded-2xl' : '',
          aspectRatio === 'video' ? 'w-full max-w-xs aspect-video rounded-2xl' : '',
          aspectRatio === 'portrait' ? 'w-28 aspect-[4/5] rounded-2xl' : '',
        ]"
      >
        <img
          :src="displayImage"
          :alt="title"
          class="w-full h-full transition-transform duration-300"
          :class="objectFit === 'contain' ? 'object-contain' : 'object-cover'"
          @error="handleImageError"
        />

        <!-- Overlay de carga -->
        <div
          v-if="isUploading"
          class="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center text-brand-pink text-xs font-medium gap-1"
        >
          <Loader2 :size="20" class="animate-spin" />
          <span>Subiendo...</span>
        </div>
      </div>

      <div class="space-y-1 text-xs text-stone-500 font-light flex-1">
        <p class="flex items-center gap-1.5 text-stone-600 font-medium">
          <ImageIcon :size="14" class="text-brand-pink" />
          <span>Estado: {{ isCustom ? 'Imagen cargada en Supabase Storage' : 'Utilizando archivo predeterminado del proyecto' }}</span>
        </p>
        <p>{{ hint }}</p>
        <p v-if="errorMessage" class="text-rose-600 font-medium pt-1">
          ⚠️ {{ errorMessage }}
        </p>
      </div>
    </div>
  </div>
</template>
