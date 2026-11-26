import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { _ as _imports_0 } from './_virtual_public-47AQPY-D.mjs';
import { u as useSiteSettings } from './useSiteSettings-B7hCZIPh.mjs';
import { W as WhatsAppButton } from './WhatsAppButton-oIlpEpkY.mjs';
import { B as BaseToast } from './BaseToast-BjT4j8cW.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, l as ssrRenderSlot_1, f as ssrRenderAttr_1, g as ssrInterpolate_1 } from '../routes/renderer.mjs';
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
import './whatsapp-zUWhdUUQ.mjs';
import './currency-D6Y8HxeD.mjs';
import './useToast-Dtb1udvd.mjs';
import '../_/shared.cjs.prod.mjs';
import 'node:stream';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';

const _sfc_main$2 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "PublicHeader",
  __ssrInlineRender: true,
  setup(__props) {
    const { settings } = useSiteSettings();
    const isMobileMenuOpen = vueExports.ref(false);
    const closeMobileMenu = () => {
      isMobileMenuOpen.value = false;
    };
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<header${ssrRenderAttrs_1(vueExports.mergeProps({ class: "sticky top-0 z-40 w-full glass-effect border-b border-brand-pink-pastel/50 transition-all duration-300" }, _attrs))}><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="flex items-center justify-between h-20">`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/",
        class: "flex items-center gap-3 group",
        onClick: closeMobileMenu
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="relative w-14 h-14 rounded-full p-1 bg-brand-pink-pastel border border-brand-pink/30 shadow-soft group-hover:scale-105 transition-transform overflow-hidden"${_scopeId}><img${ssrRenderAttr_1("src", _imports_0)} alt="Cocholatte Repostero" class="w-full h-full object-contain"${_scopeId}></div><div class="flex flex-col"${_scopeId}><span class="font-serif text-xl sm:text-2xl font-bold tracking-tight text-brand-chocolate group-hover:text-brand-pink-dark transition-colors"${_scopeId}> Cocholatte </span><span class="text-[10px] sm:text-xs font-semibold tracking-widest text-brand-pink uppercase"${_scopeId}> Repostero Artesanal </span></div>`);
          } else {
            return [
              vueExports.createVNode("div", { class: "relative w-14 h-14 rounded-full p-1 bg-brand-pink-pastel border border-brand-pink/30 shadow-soft group-hover:scale-105 transition-transform overflow-hidden" }, [
                vueExports.createVNode("img", {
                  src: _imports_0,
                  alt: "Cocholatte Repostero",
                  class: "w-full h-full object-contain"
                })
              ]),
              vueExports.createVNode("div", { class: "flex flex-col" }, [
                vueExports.createVNode("span", { class: "font-serif text-xl sm:text-2xl font-bold tracking-tight text-brand-chocolate group-hover:text-brand-pink-dark transition-colors" }, " Cocholatte "),
                vueExports.createVNode("span", { class: "text-[10px] sm:text-xs font-semibold tracking-widest text-brand-pink uppercase" }, " Repostero Artesanal ")
              ])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<nav class="hidden md:flex items-center gap-8 text-sm font-medium text-brand-chocolate">`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Inicio `);
          } else {
            return [
              vueExports.createTextVNode(" Inicio ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#productos",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Productos `);
          } else {
            return [
              vueExports.createTextVNode(" Productos ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#nosotros",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Nosotros `);
          } else {
            return [
              vueExports.createTextVNode(" Nosotros ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#contacto",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Contacto `);
          } else {
            return [
              vueExports.createTextVNode(" Contacto ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</nav><div class="hidden md:flex items-center gap-4">`);
      _push(ssrRenderComponent_1(WhatsAppButton, {
        phone: vueExports.unref(settings).whatsapp_number
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Pedir por WhatsApp `);
          } else {
            return [
              vueExports.createTextVNode(" Pedir por WhatsApp ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="flex md:hidden items-center"><button type="button" class="p-2 rounded-2xl text-brand-chocolate hover:bg-brand-pink-pastel/60 focus:outline-none focus:ring-2 focus:ring-brand-pink transition-colors" aria-label="Abrir menú">`);
      if (!isMobileMenuOpen.value) {
        _push(`<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>`);
      } else {
        _push(`<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>`);
      }
      _push(`</button></div></div></div>`);
      if (isMobileMenuOpen.value) {
        _push(`<div class="md:hidden bg-white/95 backdrop-blur-md border-b border-brand-pink-pastel px-4 pt-2 pb-6 shadow-soft"><div class="flex flex-col space-y-4 pt-2">`);
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          to: "/",
          onClick: closeMobileMenu,
          class: "text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Inicio `);
            } else {
              return [
                vueExports.createTextVNode(" Inicio ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          to: "/#productos",
          onClick: closeMobileMenu,
          class: "text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Productos `);
            } else {
              return [
                vueExports.createTextVNode(" Productos ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          to: "/#nosotros",
          onClick: closeMobileMenu,
          class: "text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Nosotros `);
            } else {
              return [
                vueExports.createTextVNode(" Nosotros ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          to: "/#contacto",
          onClick: closeMobileMenu,
          class: "text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Contacto `);
            } else {
              return [
                vueExports.createTextVNode(" Contacto ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<div class="pt-2">`);
        _push(ssrRenderComponent_1(WhatsAppButton, {
          phone: vueExports.unref(settings).whatsapp_number
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Pedir por WhatsApp `);
            } else {
              return [
                vueExports.createTextVNode(" Pedir por WhatsApp ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</header>`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/PublicHeader.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const PublicHeader = Object.assign(_sfc_main$2, { __name: "PublicHeader" });
const _sfc_main$1 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "PublicFooter",
  __ssrInlineRender: true,
  setup(__props) {
    const { settings } = useSiteSettings();
    const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<footer${ssrRenderAttrs_1(vueExports.mergeProps({ class: "bg-brand-chocolate text-brand-vanilla border-t border-brand-chocolate-light/30 pt-16 pb-12" }, _attrs))}><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10 text-left"><div class="space-y-4 md:col-span-2"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-full bg-brand-pink p-1 overflow-hidden shadow-soft"><img${ssrRenderAttr_1("src", _imports_0)} alt="Cocholatte" class="w-full h-full object-contain"></div><div><span class="font-serif text-2xl font-bold text-white block"> Cocholatte </span><span class="text-[10px] tracking-widest text-brand-pink-light uppercase font-semibold"> Repostero Artesanal </span></div></div><p class="text-xs sm:text-sm text-brand-vanilla/80 max-w-sm leading-relaxed font-light"> Repostería boutique con ingredientes selectos, hecha con amor para endulzar tus celebraciones y momentos más especiales. </p></div><div class="space-y-3"><h4 class="font-serif text-sm font-bold uppercase tracking-wider text-brand-pink-light"> Navegación </h4><ul class="space-y-2 text-xs sm:text-sm text-brand-vanilla/80"><li>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Inicio`);
          } else {
            return [
              vueExports.createTextVNode("Inicio")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li><li>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#productos",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Catálogo de Productos`);
          } else {
            return [
              vueExports.createTextVNode("Catálogo de Productos")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li><li>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#nosotros",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Sobre Nosotros`);
          } else {
            return [
              vueExports.createTextVNode("Sobre Nosotros")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li><li>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#contacto",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Contacto y Horarios`);
          } else {
            return [
              vueExports.createTextVNode("Contacto y Horarios")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li></ul></div><div class="space-y-3"><h4 class="font-serif text-sm font-bold uppercase tracking-wider text-brand-pink-light"> Síguenos </h4><ul class="space-y-2 text-xs sm:text-sm text-brand-vanilla/80">`);
      if (vueExports.unref(settings).instagram_url) {
        _push(`<li><a${ssrRenderAttr_1("href", vueExports.unref(settings).instagram_url)} target="_blank" rel="noopener noreferrer" class="hover:text-brand-pink transition-colors"> Instagram @cocholatte </a></li>`);
      } else {
        _push(`<!---->`);
      }
      if (vueExports.unref(settings).facebook_url) {
        _push(`<li><a${ssrRenderAttr_1("href", vueExports.unref(settings).facebook_url)} target="_blank" rel="noopener noreferrer" class="hover:text-brand-pink transition-colors"> Facebook </a></li>`);
      } else {
        _push(`<!---->`);
      }
      if (vueExports.unref(settings).whatsapp_number) {
        _push(`<li><span class="text-xs block text-stone-300">WhatsApp: +${ssrInterpolate_1(vueExports.unref(settings).whatsapp_number)}</span></li>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</ul></div></div><div class="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-vanilla/60 gap-4"><p>© ${ssrInterpolate_1(vueExports.unref(currentYear))} Cocholatte Repostero. Todos los derechos reservados.</p><div class="flex items-center gap-4"><span class="text-[11px]">Rancagua, Chile</span><span class="text-white/20">•</span>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/admin",
        class: "text-[11px] text-brand-vanilla/40 hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Acceso Administrador `);
          } else {
            return [
              vueExports.createTextVNode(" Acceso Administrador ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></div></div></footer>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/PublicFooter.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const PublicFooter = Object.assign(_sfc_main$1, { __name: "PublicFooter" });
const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "default",
  __ssrInlineRender: true,
  setup(__props) {
    const { settings } = useSiteSettings();
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "min-h-screen flex flex-col bg-brand-vanilla text-brand-chocolate selection:bg-brand-pink-pastel selection:text-brand-chocolate" }, _attrs))}>`);
      _push(ssrRenderComponent_1(PublicHeader, null, null, _parent));
      _push(`<main class="flex-1">`);
      ssrRenderSlot_1(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</main>`);
      _push(ssrRenderComponent_1(PublicFooter, null, null, _parent));
      _push(ssrRenderComponent_1(WhatsAppButton, {
        phone: vueExports.unref(settings).whatsapp_number,
        floating: ""
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseToast, null, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=default-BDiJhWHC.mjs.map
