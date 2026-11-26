import { u as useSupabaseClient } from './useSupabaseClient-DJk5LJy-.mjs';
import { b as useSupabaseUser, a as useState, n as navigateTo } from './server.mjs';

const useAdminAuth = () => {
  const supabase = useSupabaseClient();
  const user = useSupabaseUser();
  const isAdmin = useState("is_admin_user", () => false);
  const isCheckingAdmin = useState("checking_admin_status", () => false);
  const checkAdminStatus = async () => {
    if (!user.value) {
      isAdmin.value = false;
      return false;
    }
    isCheckingAdmin.value = true;
    try {
      const { data, error } = await supabase.from("admin_users").select("role").eq("id", user.value.id).maybeSingle();
      if (error || !data) {
        isAdmin.value = false;
        return false;
      }
      isAdmin.value = data.role === "admin" || data.role === "superadmin";
      return isAdmin.value;
    } catch {
      isAdmin.value = false;
      return false;
    } finally {
      isCheckingAdmin.value = false;
    }
  };
  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) {
      return { success: false, error: error.message };
    }
    const hasAdminAccess = await checkAdminStatus();
    if (!hasAdminAccess) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: "Tu cuenta no cuenta con permisos administrativos autorizados en Cocholatte."
      };
    }
    return { success: true, data };
  };
  const logout = async () => {
    await supabase.auth.signOut();
    isAdmin.value = false;
    navigateTo("/admin/login");
  };
  const resetPassword = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${(void 0).location.origin}/admin/recuperar-contrasena`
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
    resetPassword
  };
};

export { useAdminAuth as u };
//# sourceMappingURL=useAdminAuth-_mp9oy4P.mjs.map
