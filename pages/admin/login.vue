<script setup lang="ts">
import { ref } from 'vue';
import { useAdminAuth } from '~/composables/useAdminAuth';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseButton from '~/components/base/BaseButton.vue';

definePageMeta({
  layout: 'auth',
});

const { login } = useAdminAuth();

const email = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

const handleSubmit = async () => {
  errorMessage.value = '';
  if (!email.value || !password.value) {
    errorMessage.value = 'Por favor ingresa tu correo y contraseña.';
    return;
  }

  isLoading.value = true;
  try {
    const res = await login(email.value, password.value);
    if (!res.success) {
      errorMessage.value = res.error || 'Credenciales inválidas.';
    } else {
      navigateTo('/admin');
    }
  } catch (err: any) {
    errorMessage.value = err.message || 'Error al iniciar sesión.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-5 text-left">
    <div class="text-center pb-2">
      <h3 class="font-serif text-xl font-bold text-brand-chocolate">Iniciar Sesión</h3>
      <p class="text-xs text-stone-500 mt-1">Ingresa con tus credenciales de administrador</p>
    </div>

    <div v-if="errorMessage" class="rounded-2xl bg-rose-50 p-4 border border-rose-200 text-xs text-rose-700 leading-relaxed">
      {{ errorMessage }}
    </div>

    <BaseInput
      v-model="email"
      label="Correo Electrónico"
      type="email"
      placeholder="admin@cocholatte.cl"
      required
    />

    <BaseInput
      v-model="password"
      label="Contraseña"
      type="password"
      placeholder="••••••••"
      required
    />

    <div class="flex items-center justify-between text-xs">
      <NuxtLink to="/admin/recuperar-contrasena" class="text-brand-pink hover:text-brand-pink-dark font-medium">
        ¿Olvidaste tu contraseña?
      </NuxtLink>
    </div>

    <div class="pt-2">
      <BaseButton
        type="submit"
        variant="primary"
        size="lg"
        block
        :loading="isLoading"
      >
        Entrar al Administrador
      </BaseButton>
    </div>

    <div class="pt-4 border-t border-stone-100 text-center">
      <NuxtLink to="/" class="text-xs text-stone-400 hover:text-brand-chocolate">
        ← Volver al sitio público
      </NuxtLink>
    </div>
  </form>
</template>
