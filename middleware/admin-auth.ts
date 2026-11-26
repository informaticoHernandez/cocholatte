export default defineNuxtRouteMiddleware(async (to) => {
  // Rutas públicas de administración
  if (to.path === '/admin/login' || to.path === '/admin/recuperar-contrasena') {
    return;
  }

  // Rutas protegidas dentro de /admin
  if (to.path.startsWith('/admin')) {
    const { user, isAdmin, checkAdminStatus } = useAdminAuth();

    if (!user.value) {
      return navigateTo('/admin/login');
    }

    if (!isAdmin.value) {
      const authorized = await checkAdminStatus();
      if (!authorized) {
        return navigateTo('/admin/login');
      }
    }
  }
});
