import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { u as useAdminAuth } from './useAdminAuth-_mp9oy4P.mjs';
import { _ as _imports_0 } from './_virtual_public-47AQPY-D.mjs';
import { B as BaseToast } from './BaseToast-BjT4j8cW.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, l as ssrRenderSlot_1, h as ssrRenderClass_1, f as ssrRenderAttr_1, e as ssrRenderList_1, g as ssrInterpolate_1 } from '../routes/renderer.mjs';
import { u as useRoute } from './server.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import './useSupabaseClient-DJk5LJy-.mjs';
import './useToast-Dtb1udvd.mjs';
import '../_/shared.cjs.prod.mjs';
import 'node:stream';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import '@supabase/ssr';

const _sfc_main$2 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "AdminHeader",
  __ssrInlineRender: true,
  emits: ["toggle-sidebar"],
  setup(__props) {
    const { user } = useAdminAuth();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<header${ssrRenderAttrs_1(vueExports.mergeProps({ class: "sticky top-0 z-30 h-16 bg-white border-b border-stone-200 px-4 sm:px-6 flex items-center justify-between shadow-xs" }, _attrs))}><div class="flex items-center gap-3"><button type="button" class="lg:hidden p-2 rounded-xl text-stone-600 hover:bg-stone-100 focus:outline-none" aria-label="Menú"><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg></button><div class="flex items-center gap-2"><span class="text-xs font-semibold text-brand-pink uppercase tracking-wider hidden sm:inline"> Panel de Administración </span></div></div><div class="flex items-center gap-4">`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/",
        target: "_blank",
        class: "text-xs font-medium text-stone-600 hover:text-brand-pink flex items-center gap-1.5 transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span${_scopeId}>Ver sitio</span><svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"${_scopeId}></path></svg>`);
          } else {
            return [
              vueExports.createVNode("span", null, "Ver sitio"),
              (vueExports.openBlock(), vueExports.createBlock("svg", {
                class: "h-3.5 w-3.5",
                fill: "none",
                viewBox: "0 0 24 24",
                stroke: "currentColor"
              }, [
                vueExports.createVNode("path", {
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "stroke-width": "2",
                  d: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<div class="h-4 w-px bg-stone-200"></div><div class="flex items-center gap-2"><span class="text-xs text-stone-500 hidden md:inline truncate max-w-[180px]">${ssrInterpolate_1(vueExports.unref(user)?.email)}</span><button type="button" class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"> Cerrar sesión </button></div></div></header>`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/admin/AdminHeader.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const AdminHeader = Object.assign(_sfc_main$2, { __name: "AdminHeader" });
const _sfc_main$1 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "AdminSidebar",
  __ssrInlineRender: true,
  props: {
    isOpen: { type: Boolean }
  },
  emits: ["close"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    const route = useRoute();
    const links = [
      { label: "Inicio", path: "/admin", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
      { label: "Mis Productos", path: "/admin/productos", icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" },
      { label: "Categorías", path: "/admin/categorias", icon: "M4 6h16M4 10h16M4 14h16M4 18h16" },
      { label: "Mi Sitio Web", path: "/admin/contenido", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" },
      { label: "Configuración", path: "/admin/configuracion", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" }
    ];
    const isActive = (path) => {
      if (path === "/admin") {
        return route.path === "/admin";
      }
      return route.path.startsWith(path);
    };
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs_1(_attrs)}>`);
      if (__props.isOpen) {
        _push(`<div class="fixed inset-0 z-40 bg-brand-chocolate/40 backdrop-blur-xs lg:hidden"></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<aside class="${ssrRenderClass_1([__props.isOpen ? "translate-x-0" : "-translate-x-full", "fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-stone-200 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0"])}"><div><div class="h-20 flex items-center gap-3 px-6 border-b border-stone-100"><div class="w-10 h-10 rounded-full bg-brand-pink p-1 overflow-hidden shadow-soft"><img${ssrRenderAttr_1("src", _imports_0)} alt="Cocholatte" class="w-full h-full object-contain"></div><div><h2 class="font-serif text-lg font-bold text-brand-chocolate">Cocholatte</h2><span class="text-[10px] uppercase tracking-wider text-brand-pink font-semibold">Administración</span></div></div><nav class="p-4 space-y-1 text-left"><!--[-->`);
      ssrRenderList_1(links, (item) => {
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          key: item.path,
          to: item.path,
          onClick: ($event) => emit("close"),
          class: ["flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors", [
            isActive(item.path) ? "bg-brand-pink text-white shadow-soft" : "text-stone-600 hover:bg-brand-pink-pastel/50 hover:text-brand-chocolate"
          ]]
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<svg class="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${ssrRenderAttr_1("d", item.icon)}${_scopeId}></path></svg><span${_scopeId}>${ssrInterpolate_1(item.label)}</span>`);
            } else {
              return [
                (vueExports.openBlock(), vueExports.createBlock("svg", {
                  class: "h-5 w-5 flex-shrink-0",
                  fill: "none",
                  viewBox: "0 0 24 24",
                  stroke: "currentColor"
                }, [
                  vueExports.createVNode("path", {
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    "stroke-width": "2",
                    d: item.icon
                  }, null, 8, ["d"])
                ])),
                vueExports.createVNode("span", null, vueExports.toDisplayString(item.label), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></nav></div><div class="p-4 border-t border-stone-100 text-left"><div class="rounded-2xl bg-brand-vanilla p-3 text-xs text-stone-500"><p class="font-medium text-brand-chocolate">Cocholatte v1.0</p><p class="text-[11px] text-stone-400 mt-0.5">Repostería Artesanal</p></div></div></aside></div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/admin/AdminSidebar.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const AdminSidebar = Object.assign(_sfc_main$1, { __name: "AdminSidebar" });
const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "admin",
  __ssrInlineRender: true,
  setup(__props) {
    const isSidebarOpen = vueExports.ref(false);
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "min-h-screen bg-stone-50 text-brand-chocolate" }, _attrs))}>`);
      _push(ssrRenderComponent_1(AdminSidebar, {
        "is-open": isSidebarOpen.value,
        onClose: ($event) => isSidebarOpen.value = false
      }, null, _parent));
      _push(`<div class="lg:pl-64 flex flex-col min-h-screen">`);
      _push(ssrRenderComponent_1(AdminHeader, {
        onToggleSidebar: ($event) => isSidebarOpen.value = !isSidebarOpen.value
      }, null, _parent));
      _push(`<main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">`);
      ssrRenderSlot_1(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</main></div>`);
      _push(ssrRenderComponent_1(BaseToast, null, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/admin.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=admin-Ca3G4Fjt.mjs.map
