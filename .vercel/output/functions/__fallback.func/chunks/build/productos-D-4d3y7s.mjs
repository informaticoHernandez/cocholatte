import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { u as useProducts } from './useProducts-Chm3kkWa.mjs';
import { u as useCategories } from './useCategories-DyGTU9d7.mjs';
import { u as useToast } from './useToast-Dtb1udvd.mjs';
import { f as formatCLP } from './currency-D6Y8HxeD.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { B as BaseBadge } from './BaseBadge-DXRWPWeX.mjs';
import { B as BaseConfirmDialog } from './BaseConfirmDialog-DyDOZmH4.mjs';
import { B as BaseSwitch } from './BaseSwitch-DLnB5BLy.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, f as ssrRenderAttr_1, j as ssrIncludeBooleanAttr, m as ssrLooseContain_1, n as ssrLooseEqual_1, e as ssrRenderList_1, g as ssrInterpolate_1 } from '../routes/renderer.mjs';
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
    const { products, updateProduct, deleteProduct } = useProducts();
    const { categories } = useCategories();
    const toast = useToast();
    const searchQuery = vueExports.ref("");
    const selectedCategoryId = vueExports.ref("");
    const productToDelete = vueExports.ref(null);
    const isDeleteDialogOpen = vueExports.ref(false);
    const isDeleting = vueExports.ref(false);
    const filteredProducts = vueExports.computed(() => {
      return products.value.filter((p) => {
        if (selectedCategoryId.value && p.category_id !== selectedCategoryId.value) {
          return false;
        }
        if (searchQuery.value.trim().length > 0) {
          const q = searchQuery.value.toLowerCase().trim();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      });
    });
    const handleToggleActive = async (product, newValue) => {
      const res = await updateProduct(product.id, { is_active: newValue });
      if (res.success) {
        toast.success(newValue ? "Producto publicado" : "Producto guardado como borrador");
      } else {
        toast.error("No se pudo actualizar el estado");
      }
    };
    const handleDelete = async () => {
      if (!productToDelete.value) return;
      isDeleting.value = true;
      try {
        const res = await deleteProduct(productToDelete.value.id);
        if (res.success) {
          toast.success("Producto eliminado con éxito");
          isDeleteDialogOpen.value = false;
        } else {
          toast.error(res.error || "No se pudo eliminar el producto");
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        isDeleting.value = false;
      }
    };
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "space-y-6 text-left" }, _attrs))}><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div><h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate"> Mis Productos </h1><p class="text-xs sm:text-sm text-stone-500 mt-1"> Administra el catálogo, precios, disponibilidad y fotografías </p></div>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, { to: "/admin/productos/nuevo" }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent_1(BaseButton, {
              variant: "primary",
              size: "md"
            }, {
              default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(`<svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId2}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId2}></path></svg> Nuevo Producto `);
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
                    vueExports.createTextVNode(" Nuevo Producto ")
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
                  vueExports.createTextVNode(" Nuevo Producto ")
                ]),
                _: 1
              })
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="bg-white rounded-3xl p-4 sm:p-6 border border-stone-200 shadow-card flex flex-col sm:flex-row gap-4"><div class="flex-1 relative"><input${ssrRenderAttr_1("value", searchQuery.value)} type="text" placeholder="Buscar producto por nombre..." class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"></div><div class="sm:w-64"><select class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"><option value=""${ssrIncludeBooleanAttr(Array.isArray(selectedCategoryId.value) ? ssrLooseContain_1(selectedCategoryId.value, "") : ssrLooseEqual_1(selectedCategoryId.value, "")) ? " selected" : ""}>Todas las categorías</option><!--[-->`);
      ssrRenderList_1(vueExports.unref(categories), (cat) => {
        _push(`<option${ssrRenderAttr_1("value", cat.id)}${ssrIncludeBooleanAttr(Array.isArray(selectedCategoryId.value) ? ssrLooseContain_1(selectedCategoryId.value, cat.id) : ssrLooseEqual_1(selectedCategoryId.value, cat.id)) ? " selected" : ""}>${ssrInterpolate_1(cat.name)}</option>`);
      });
      _push(`<!--]--></select></div></div><div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden"><div class="block md:hidden divide-y divide-stone-100"><!--[-->`);
      ssrRenderList_1(filteredProducts.value, (product) => {
        _push(`<div class="p-4 space-y-3"><div class="flex items-center gap-3"><div class="w-14 h-14 rounded-2xl bg-brand-vanilla overflow-hidden border border-brand-pink-pastel/40 flex-shrink-0"><img${ssrRenderAttr_1("src", product.image_path || "/images/seed/torta-chocolate.svg")}${ssrRenderAttr_1("alt", product.name)} class="w-full h-full object-cover"></div><div class="flex-1 min-w-0"><p class="font-serif text-sm font-bold text-brand-chocolate truncate">${ssrInterpolate_1(product.name)}</p><p class="text-[11px] text-stone-500">${ssrInterpolate_1(product.category?.name || "Sin categoría")}</p><p class="text-xs font-bold text-brand-chocolate mt-0.5">${ssrInterpolate_1(vueExports.unref(formatCLP)(product.price))}</p></div></div><div class="flex items-center justify-between pt-2 border-t border-stone-50 text-xs"><div class="flex items-center gap-2">`);
        _push(ssrRenderComponent_1(BaseSwitch, {
          "model-value": product.is_active,
          "onUpdate:modelValue": ($event) => handleToggleActive(product, $event)
        }, null, _parent));
        _push(`<span class="text-[11px] text-stone-500">${ssrInterpolate_1(product.is_active ? "Visible" : "Oculto")}</span></div><div class="flex items-center gap-2">`);
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          to: `/admin/productos/${product.id}`
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<button class="p-2 rounded-xl text-stone-600 hover:bg-stone-100"${_scopeId}><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"${_scopeId}></path></svg></button>`);
            } else {
              return [
                vueExports.createVNode("button", { class: "p-2 rounded-xl text-stone-600 hover:bg-stone-100" }, [
                  (vueExports.openBlock(), vueExports.createBlock("svg", {
                    class: "h-4 w-4",
                    fill: "none",
                    viewBox: "0 0 24 24",
                    stroke: "currentColor"
                  }, [
                    vueExports.createVNode("path", {
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round",
                      "stroke-width": "2",
                      d: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    })
                  ]))
                ])
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`<button class="p-2 rounded-xl text-rose-600 hover:bg-rose-50"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button></div></div></div>`);
      });
      _push(`<!--]--></div><div class="hidden md:block overflow-x-auto"><table class="w-full text-left text-xs"><thead class="bg-stone-50 text-stone-500 uppercase tracking-wider border-b border-stone-200"><tr><th class="py-4 px-6">Producto</th><th class="py-4 px-6">Categoría</th><th class="py-4 px-6">Precio</th><th class="py-4 px-6">Disponibilidad</th><th class="py-4 px-6">Visible</th><th class="py-4 px-6 text-right">Acciones</th></tr></thead><tbody class="divide-y divide-stone-100"><!--[-->`);
      ssrRenderList_1(filteredProducts.value, (product) => {
        _push(`<tr class="hover:bg-stone-50/80 transition-colors"><td class="py-4 px-6"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-xl bg-brand-vanilla overflow-hidden border border-brand-pink-pastel/40 flex-shrink-0"><img${ssrRenderAttr_1("src", product.image_path || "/images/seed/torta-chocolate.svg")}${ssrRenderAttr_1("alt", product.name)} class="w-full h-full object-cover"></div><div><p class="font-serif text-sm font-bold text-brand-chocolate">${ssrInterpolate_1(product.name)}</p>`);
        if (product.is_featured) {
          _push(`<span class="text-[10px] text-brand-pink font-semibold"> ⭐ Destacado </span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div></td><td class="py-4 px-6 text-stone-600 font-medium">${ssrInterpolate_1(product.category?.name || "—")}</td><td class="py-4 px-6 font-serif font-bold text-sm text-brand-chocolate">${ssrInterpolate_1(vueExports.unref(formatCLP)(product.price))}</td><td class="py-4 px-6">`);
        _push(ssrRenderComponent_1(BaseBadge, {
          variant: product.availability === "available" ? "success" : product.availability === "made_to_order" ? "warning" : "danger",
          size: "sm"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate_1(product.availability === "available" ? "Disponible" : product.availability === "made_to_order" ? "Por encargo" : "Agotado")}`);
            } else {
              return [
                vueExports.createTextVNode(vueExports.toDisplayString(product.availability === "available" ? "Disponible" : product.availability === "made_to_order" ? "Por encargo" : "Agotado"), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</td><td class="py-4 px-6">`);
        _push(ssrRenderComponent_1(BaseSwitch, {
          "model-value": product.is_active,
          "onUpdate:modelValue": ($event) => handleToggleActive(product, $event)
        }, null, _parent));
        _push(`</td><td class="py-4 px-6 text-right space-x-2">`);
        _push(ssrRenderComponent_1(_component_NuxtLink, {
          to: `/admin/productos/${product.id}`
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<button class="rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors"${_scopeId}> Editar </button>`);
            } else {
              return [
                vueExports.createVNode("button", { class: "rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors" }, " Editar ")
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`<button class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"> Eliminar </button></td></tr>`);
      });
      _push(`<!--]--></tbody></table></div>`);
      if (filteredProducts.value.length === 0) {
        _push(`<div class="p-12 text-center text-stone-500"><p class="text-sm">No se encontraron productos con los filtros seleccionados.</p></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      _push(ssrRenderComponent_1(BaseConfirmDialog, {
        modelValue: isDeleteDialogOpen.value,
        "onUpdate:modelValue": ($event) => isDeleteDialogOpen.value = $event,
        title: "¿Eliminar producto?",
        message: `¿Estás seguro de que deseas eliminar permanentemente el producto '${productToDelete.value?.name}'? Esta acción no se puede deshacer.`,
        "confirm-text": "Eliminar Producto",
        variant: "danger",
        loading: isDeleting.value,
        onConfirm: handleDelete
      }, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/productos/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=productos-D-4d3y7s.mjs.map
