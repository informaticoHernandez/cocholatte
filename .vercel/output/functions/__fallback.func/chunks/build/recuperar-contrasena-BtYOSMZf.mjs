import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { u as useAdminAuth } from './useAdminAuth-_mp9oy4P.mjs';
import { B as BaseInput } from './BaseInput-CCp0YuxI.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, h as ssrRenderClass_1, g as ssrInterpolate_1, a as ssrRenderComponent_1 } from '../routes/renderer.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import './server.mjs';
import '@supabase/ssr';
import './useSupabaseClient-DJk5LJy-.mjs';
import '../_/shared.cjs.prod.mjs';
import 'node:stream';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';

const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "recuperar-contrasena",
  __ssrInlineRender: true,
  setup(__props) {
    useAdminAuth();
    const email = vueExports.ref("");
    const isLoading = vueExports.ref(false);
    const message = vueExports.ref("");
    const isSuccess = vueExports.ref(false);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<form${ssrRenderAttrs_1(vueExports.mergeProps({ class: "space-y-5 text-left" }, _attrs))}><div class="text-center pb-2"><h3 class="font-serif text-xl font-bold text-brand-chocolate">Recuperar Contraseña</h3><p class="text-xs text-stone-500 mt-1">Ingresa tu correo para recibir las instrucciones</p></div>`);
      if (message.value) {
        _push(`<div class="${ssrRenderClass_1([isSuccess.value ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700", "rounded-2xl p-4 text-xs leading-relaxed border"])}">${ssrInterpolate_1(message.value)}</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: email.value,
        "onUpdate:modelValue": ($event) => email.value = $event,
        label: "Correo Electrónico",
        type: "email",
        placeholder: "admin@cocholatte.cl",
        required: ""
      }, null, _parent));
      _push(`<div class="pt-2">`);
      _push(ssrRenderComponent_1(BaseButton, {
        type: "submit",
        variant: "primary",
        size: "lg",
        block: "",
        loading: isLoading.value
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Enviar enlace `);
          } else {
            return [
              vueExports.createTextVNode(" Enviar enlace ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="pt-4 border-t border-stone-100 text-center">`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/admin/login",
        class: "text-xs text-brand-pink hover:underline font-medium"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` ← Volver a inicio de sesión `);
          } else {
            return [
              vueExports.createTextVNode(" ← Volver a inicio de sesión ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></form>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/recuperar-contrasena.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=recuperar-contrasena-BtYOSMZf.mjs.map
