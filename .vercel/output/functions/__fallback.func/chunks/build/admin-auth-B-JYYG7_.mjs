import { z as executeAsync } from '../_/nitro.mjs';
import { d as defineNuxtRouteMiddleware, n as navigateTo } from './server.mjs';
import { u as useAdminAuth } from './useAdminAuth-_mp9oy4P.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'vue';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'vue/server-renderer';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'vue-router';
import '@supabase/ssr';
import './useSupabaseClient-DJk5LJy-.mjs';

const adminAuth = defineNuxtRouteMiddleware(async (to) => {
  let __temp, __restore;
  if (to.path === "/admin/login" || to.path === "/admin/recuperar-contrasena") {
    return;
  }
  if (to.path.startsWith("/admin")) {
    const { user, isAdmin, checkAdminStatus } = useAdminAuth();
    if (!user.value) {
      return navigateTo("/admin/login");
    }
    if (!isAdmin.value) {
      const authorized = ([__temp, __restore] = executeAsync(() => checkAdminStatus()), __temp = await __temp, __restore(), __temp);
      if (!authorized) {
        return navigateTo("/admin/login");
      }
    }
  }
});

export { adminAuth as default };
//# sourceMappingURL=admin-auth-B-JYYG7_.mjs.map
