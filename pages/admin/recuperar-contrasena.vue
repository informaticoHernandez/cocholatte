<script setup lang="ts">
import { ref } from 'vue';
import { useAdminAuth } from '~/composables/useAdminAuth';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseButton from '~/components/base/BaseButton.vue';

definePageMeta({
  layout: 'auth',
});

const { resetPassword } = useAdminAuth();

const email = ref('');
const isLoading = ref(false);
const message = ref('');
const isSuccess = ref(false);

const handleReset = async () => {
  message.value = '';
  if (!email.value) {
    message.value = 'Por favor ingresa tu correo electrónico.';
    return;
  }

  isLoading.value = true;
  try {
    const res = await resetPassword(email.value);
    if (res.success) {
      isSuccess.value = true;
      message.value = 'Hemos enviado un enlace de recuperación a tu correo electrónico.';
    } else {
      isSuccess.value = false;
      message.value = res.error || 'No se pudo enviar el correo de recuperación.';
    }
  } catch (err: any) {
    isSuccess.value = false;
    message.value = err.message || 'Error inesperado.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <form @submit.prevent="handleReset" class="space-y-5 text-left">
    <div class="text-center pb-2">
      <h3 class="font-serif text-xl font-bold text-brand-chocolate">Recuperar Contraseña</h3>
      <p class="text-xs text-stone-500 mt-1">Ingresa tu correo para recibir las instrucciones</p>
    </div>

    <div
      v-if="message"
      class="rounded-2xl p-4 text-xs leading-relaxed border"
      :class="isSuccess ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-700'"
    >
      {{ message }}
    </div>

    <BaseInput
      v-model="email"
      label="Correo Electrónico"
      type="email"
      placeholder="admin@cocholatte.cl"
      required
    />

    <div class="pt-2">
      <BaseButton
        type="submit"
        variant="primary"
        size="lg"
        block
        :loading="isLoading"
      >
        Enviar enlace
      </BaseButton>
    </div>

    <div class="pt-4 border-t border-stone-100 text-center">
      <NuxtLink to="/admin/login" class="text-xs text-brand-pink hover:underline font-medium">
        ← Volver a inicio de sesión
      </NuxtLink>
    </div>
  </form>
</template>
