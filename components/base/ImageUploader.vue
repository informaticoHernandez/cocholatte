<script setup lang="ts">
import { ref } from 'vue';
import BaseButton from './BaseButton.vue';

interface Props {
  modelValue?: string | null;
  label?: string;
  maxSizeMb?: number;
  bucket?: string;
  hint?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: 'Fotografía',
  maxSizeMb: 5,
  bucket: 'products',
  hint: 'Formatos soportados: JPG, PNG o WebP. Máximo 5 MB.',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', url: string): void;
  (e: 'file-selected', file: File): void;
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const previewUrl = ref<string>(props.modelValue || '');
const isDragging = ref(false);
const errorMessage = ref('');
const isProcessing = ref(false);

const triggerFileSelect = () => {
  if (!props.disabled && fileInput.value) {
    fileInput.value.click();
  }
};

const handleDragOver = (e: DragEvent) => {
  e.preventDefault();
  if (!props.disabled) {
    isDragging.value = true;
  }
};

const handleDragLeave = () => {
  isDragging.value = false;
};

const handleDrop = (e: DragEvent) => {
  e.preventDefault();
  isDragging.value = false;
  if (props.disabled) return;

  if (e.dataTransfer && e.dataTransfer.files.length > 0) {
    processFile(e.dataTransfer.files[0]);
  }
};

const onFileInputChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    processFile(target.files[0]);
  }
};

/**
 * Valida y procesa el archivo seleccionado.
 * Comprime imágenes grandes usando HTML Canvas a WebP de alta fidelidad.
 */
const processFile = async (file: File) => {
  errorMessage.value = '';

  const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    errorMessage.value = 'Solo se permiten imágenes JPEG, PNG o WebP.';
    return;
  }

  const maxBytes = props.maxSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    errorMessage.value = `El archivo supera el tamaño máximo permitido de ${props.maxSizeMb} MB.`;
    return;
  }

  isProcessing.value = true;
  try {
    // Si la imagen es muy pesada o de gran resolución, optimizarla a WebP mediante Canvas
    const optimized = await optimizeImageToWebP(file);
    previewUrl.value = URL.createObjectURL(optimized);
    emit('file-selected', optimized);
  } catch (err) {
    // Fallback: usar el archivo original si falla la compresión
    previewUrl.value = URL.createObjectURL(file);
    emit('file-selected', file);
  } finally {
    isProcessing.value = false;
  }
};

const optimizeImageToWebP = (file: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1600;
        const maxHeight = 1600;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const fileName = file.name.replace(/\.[^/.]+$/, '') + '.webp';
              const webpFile = new File([blob], fileName, { type: 'image/webp' });
              resolve(webpFile);
            } else {
              resolve(file);
            }
          },
          'image/webp',
          0.85
        );
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const clearImage = (e: Event) => {
  e.stopPropagation();
  previewUrl.value = '';
  errorMessage.value = '';
  if (fileInput.value) {
    fileInput.value.value = '';
  }
  emit('update:modelValue', '');
};
</script>

<template>
  <div class="w-full text-left">
    <label v-if="label" class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">
      {{ label }}
    </label>

    <div
      @click="triggerFileSelect"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      class="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all cursor-pointer overflow-hidden group min-h-[160px]"
      :class="[
        isDragging ? 'border-brand-pink bg-brand-pink-pastel/50' : 'border-stone-200 hover:border-brand-pink-light bg-brand-vanilla/40',
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      ]"
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="hidden"
        @change="onFileInputChange"
        :disabled="disabled"
      />

      <!-- Previsualización si existe imagen -->
      <div v-if="previewUrl" class="relative w-full flex flex-col items-center">
        <div class="relative max-h-48 rounded-xl overflow-hidden shadow-soft mb-3 border border-brand-pink-pastel">
          <img
            :src="previewUrl"
            alt="Vista previa"
            class="max-h-48 w-auto object-cover rounded-xl transition-transform group-hover:scale-105"
          />
          <button
            type="button"
            @click="clearImage"
            class="absolute top-2 right-2 rounded-full bg-rose-500/90 text-white p-1.5 shadow-md hover:bg-rose-600 transition-colors"
            title="Quitar imagen"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p class="text-xs text-brand-pink-dark font-medium">Haz clic para cambiar la fotografía</p>
      </div>

      <!-- Estado vacío para subir -->
      <div v-else class="flex flex-col items-center justify-center text-center p-4">
        <div class="mb-3 rounded-full bg-brand-pink-pastel p-3 text-brand-pink group-hover:scale-110 transition-transform">
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p class="text-sm font-medium text-brand-chocolate">
          Toca o arrastra una foto aquí
        </p>
        <p class="text-xs text-stone-500 mt-1">
          {{ hint }}
        </p>
      </div>

      <!-- Loader de optimización -->
      <div v-if="isProcessing" class="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center">
        <div class="animate-spin rounded-full h-8 w-8 border-2 border-brand-pink border-t-transparent"></div>
      </div>
    </div>

    <p v-if="errorMessage" class="mt-1.5 text-xs text-rose-500 font-medium">{{ errorMessage }}</p>
  </div>
</template>
