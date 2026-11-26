import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { u as useProducts } from './useProducts-Chm3kkWa.mjs';
import { u as useCategories } from './useCategories-DyGTU9d7.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, g as ssrInterpolate_1 } from '../routes/renderer.mjs';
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
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { products } = useProducts();
    useCategories();
    const countPublicados = vueExports.computed(() => products.value.filter((p) => p.is_active).length);
    const countOcultos = vueExports.computed(() => products.value.filter((p) => !p.is_active).length);
    const countAgotados = vueExports.computed(() => products.value.filter((p) => p.availability === "sold_out").length);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "space-y-8 text-left" }, _attrs))}><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div><h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate"> Panel de Control </h1><p class="text-xs sm:text-sm text-stone-500 mt-1"> Bienvenido al administrador de Cocholatte Repostero </p></div>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, { to: "/admin/productos/nuevo" }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent_1(BaseButton, {
              variant: "primary",
              size: "md"
            }, {
              default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(`<svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId2}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId2}></path></svg> Crear Nuevo Producto `);
                } else {
                  return [
                    (vueExports.openBlock(), vueExports.createBlock("svg", {
                      class: "h-4 w-4 mr-1.5",
                      fill: "none",
                      viewBox: "0 0 24 24",
                      stroke: "currentColor"
                    }, [
                      vueExports.createVNode("path", {
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round",
                        "stroke-width": "2",
                        d: "M12 4v16m8-8H4"
                      })
                    ])),
                    vueExports.createTextVNode(" Crear Nuevo Producto ")
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
          } else {
            return [
              vueExports.createVNode(BaseButton, {
                variant: "primary",
                size: "md"
              }, {
                default: vueExports.withCtx(() => [
                  (vueExports.openBlock(), vueExports.createBlock("svg", {
                    class: "h-4 w-4 mr-1.5",
                    fill: "none",
                    viewBox: "0 0 24 24",
                    stroke: "currentColor"
                  }, [
                    vueExports.createVNode("path", {
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round",
                      "stroke-width": "2",
                      d: "M12 4v16m8-8H4"
                    })
                  ])),
                  vueExports.createTextVNode(" Crear Nuevo Producto ")
                ]),
                _: 1
              })
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="grid grid-cols-1 sm:grid-cols-3 gap-6"><div class="bg-white rounded-3xl p-6 border border-brand-pink-pastel shadow-soft"><div class="flex items-center justify-between"><span class="text-xs font-semibold uppercase tracking-wider text-stone-500">Publicados</span><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span></div><p class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate mt-3">${ssrInterpolate_1(countPublicados.value)}</p><p class="text-xs text-stone-400 mt-1">Visibles en el catálogo público</p></div><div class="bg-white rounded-3xl p-6 border border-stone-200 shadow-soft"><div class="flex items-center justify-between"><span class="text-xs font-semibold uppercase tracking-wider text-stone-500">Ocultos / Borradores</span><span class="w-2.5 h-2.5 rounded-full bg-stone-400"></span></div><p class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate mt-3">${ssrInterpolate_1(countOcultos.value)}</p><p class="text-xs text-stone-400 mt-1">No visibles para los clientes</p></div><div class="bg-white rounded-3xl p-6 border border-rose-100 shadow-soft"><div class="flex items-center justify-between"><span class="text-xs font-semibold uppercase tracking-wider text-stone-500">Agotados</span><span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span></div><p class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate mt-3">${ssrInterpolate_1(countAgotados.value)}</p><p class="text-xs text-stone-400 mt-1">Identificados sin opción de pedido</p></div></div><div><h2 class="font-serif text-xl font-bold text-brand-chocolate mb-4"> Accesos Rápidos </h2><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/admin/productos",
        class: "bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"${_scopeId}><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"${_scopeId}></path></svg></div><h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark"${_scopeId}>Mis Productos</h3><p class="text-xs text-stone-500 mt-1"${_scopeId}>Crear, editar precios y fotos</p>`);
          } else {
            return [
              vueExports.createVNode("div", { class: "w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" }, [
                (vueExports.openBlock(), vueExports.createBlock("svg", {
                  class: "h-6 w-6",
                  fill: "none",
                  viewBox: "0 0 24 24",
                  stroke: "currentColor"
                }, [
                  vueExports.createVNode("path", {
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    "stroke-width": "2",
                    d: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  })
                ]))
              ]),
              vueExports.createVNode("h3", { class: "font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark" }, "Mis Productos"),
              vueExports.createVNode("p", { class: "text-xs text-stone-500 mt-1" }, "Crear, editar precios y fotos")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/admin/categorias",
        class: "bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"${_scopeId}><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"${_scopeId}></path></svg></div><h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark"${_scopeId}>Categorías</h3><p class="text-xs text-stone-500 mt-1"${_scopeId}>Organizar tortas, brownies, etc.</p>`);
          } else {
            return [
              vueExports.createVNode("div", { class: "w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" }, [
                (vueExports.openBlock(), vueExports.createBlock("svg", {
                  class: "h-6 w-6",
                  fill: "none",
                  viewBox: "0 0 24 24",
                  stroke: "currentColor"
                }, [
                  vueExports.createVNode("path", {
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    "stroke-width": "2",
                    d: "M4 6h16M4 10h16M4 14h16M4 18h16"
                  })
                ]))
              ]),
              vueExports.createVNode("h3", { class: "font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark" }, "Categorías"),
              vueExports.createVNode("p", { class: "text-xs text-stone-500 mt-1" }, "Organizar tortas, brownies, etc.")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/admin/contenido",
        class: "bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"${_scopeId}><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"${_scopeId}></path></svg></div><h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark"${_scopeId}>Mi Sitio Web</h3><p class="text-xs text-stone-500 mt-1"${_scopeId}>Editar textos, portada y fotos</p>`);
          } else {
            return [
              vueExports.createVNode("div", { class: "w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" }, [
                (vueExports.openBlock(), vueExports.createBlock("svg", {
                  class: "h-6 w-6",
                  fill: "none",
                  viewBox: "0 0 24 24",
                  stroke: "currentColor"
                }, [
                  vueExports.createVNode("path", {
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    "stroke-width": "2",
                    d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  })
                ]))
              ]),
              vueExports.createVNode("h3", { class: "font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark" }, "Mi Sitio Web"),
              vueExports.createVNode("p", { class: "text-xs text-stone-500 mt-1" }, "Editar textos, portada y fotos")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/admin/configuracion",
        class: "bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"${_scopeId}><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"${_scopeId}></path></svg></div><h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark"${_scopeId}>Configuración</h3><p class="text-xs text-stone-500 mt-1"${_scopeId}>Número de WhatsApp y redes</p>`);
          } else {
            return [
              vueExports.createVNode("div", { class: "w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" }, [
                (vueExports.openBlock(), vueExports.createBlock("svg", {
                  class: "h-6 w-6",
                  fill: "none",
                  viewBox: "0 0 24 24",
                  stroke: "currentColor"
                }, [
                  vueExports.createVNode("path", {
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round",
                    "stroke-width": "2",
                    d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  })
                ]))
              ]),
              vueExports.createVNode("h3", { class: "font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark" }, "Configuración"),
              vueExports.createVNode("p", { class: "text-xs text-stone-500 mt-1" }, "Número de WhatsApp y redes")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=admin-FY2dVna2.mjs.map
