export const useAdminAuth = () => {
  const supabase = useSupabaseClient();
  const user = useSupabaseUser();
  const isAdmin = useState<boolean>('is_admin_user', () => false);
  const isCheckingAdmin = useState<boolean>('checking_admin_status', () => false);

  /**
   * Verifica de forma segura si el usuario autenticado está registrado
   * en la tabla admin_users de la base de datos (autorización estricta).
   */
  const checkAdminStatus = async (): Promise<boolean> => {
    if (!user.value) {
      isAdmin.value = false;
      return false;
    }

    isCheckingAdmin.value = true;
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('role')
        .eq('id', user.value.id)
        .maybeSingle();

      if (error || !data) {
        isAdmin.value = false;
        return false;
      }

      isAdmin.value = data.role === 'admin' || data.role === 'superadmin';
      return isAdmin.value;
    } catch {
      isAdmin.value = false;
      return false;
    } finally {
      isCheckingAdmin.value = false;
    }
  };

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Verificar si tiene rol administrativo
    const hasAdminAccess = await checkAdminStatus();
    if (!hasAdminAccess) {
      // Cerrar sesión si no es administrador autorizado
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Tu cuenta no cuenta con permisos administrativos autorizados en Cocholatte.',
      };
    }

    return { success: true, data };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    isAdmin.value = false;
    navigateTo('/admin/login');
  };

  const resetPassword = async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/recuperar-contrasena`,
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, data };
  };

  return {
    user,
    isAdmin,
    isCheckingAdmin,
    checkAdminStatus,
    login,
    logout,
    resetPassword,
  };
};
