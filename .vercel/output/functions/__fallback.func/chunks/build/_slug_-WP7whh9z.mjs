import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { u as useProducts } from './useProducts-Chm3kkWa.mjs';
import { u as useSiteSettings } from './useSiteSettings-B7hCZIPh.mjs';
import { f as formatCLP } from './currency-D6Y8HxeD.mjs';
import { b as buildWhatsAppOrderMessage, g as getWhatsAppLink } from './whatsapp-zUWhdUUQ.mjs';
import { B as BaseBadge } from './BaseBadge-DXRWPWeX.mjs';
import { Q as QuantitySelector, P as ProductCard, a as ProductDetailModal } from './ProductDetailModal-WHTlgqJT.mjs';
import { B as BaseTextarea } from './BaseTextarea-0rDpcIX8.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { u as useHead } from './v4-CZdLdw80.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, g as ssrInterpolate_1, f as ssrRenderAttr_1, e as ssrRenderList_1, h as ssrRenderClass_1 } from '../routes/renderer.mjs';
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
import '../_/shared.cjs.prod.mjs';
import 'node:stream';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import '@supabase/ssr';

const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "[slug]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    const slug = vueExports.computed(() => route.params.slug);
    const { getProductBySlug, products, fetchProducts } = useProducts();
    const { settings } = useSiteSettings();
    const product = vueExports.ref(([__temp, __restore] = vueExports.withAsyncContext(() => getProductBySlug(slug.value)), __temp = await __temp, __restore(), __temp));
    const quantity = vueExports.ref(1);
    const notes = vueExports.ref("");
    const activeImageIndex = vueExports.ref(0);
    const modalProduct = vueExports.ref(null);
    const isModalOpen = vueExports.ref(false);
    if (!product.value) {
      [__temp, __restore] = vueExports.withAsyncContext(() => fetchProducts()), await __temp, __restore();
      product.value = ([__temp, __restore] = vueExports.withAsyncContext(() => getProductBySlug(slug.value)), __temp = await __temp, __restore(), __temp);
    }
    const relatedProducts = vueExports.computed(() => {
      if (!product.value) return [];
      return products.value.filter((p) => p.category_id === product.value?.category_id && p.id !== product.value?.id && p.is_active).slice(0, 4);
    });
    const isSoldOut = vueExports.computed(() => product.value?.availability === "sold_out");
    const totalReferencial = vueExports.computed(() => {
      if (!product.value) return 0;
      return product.value.price * quantity.value;
    });
    const images = vueExports.computed(() => {
      if (!product.value) return [];
      const list = [];
      if (product.value.image_path) list.push(product.value.image_path);
      if (product.value.additional_images && Array.isArray(product.value.additional_images)) {
        product.value.additional_images.forEach((img) => {
          if (img && !list.includes(img)) list.push(img);
        });
      }
      return list.length > 0 ? list : ["/images/seed/torta-chocolate.svg"];
    });
    const waLink = vueExports.computed(() => {
      if (!product.value || isSoldOut.value) return "";
      const message = buildWhatsAppOrderMessage({
        productName: product.value.name,
        quantity: quantity.value,
        unitPrice: product.value.price,
        notes: notes.value
      });
      return getWhatsAppLink(settings.value.whatsapp_number, message);
    });
    const openWhatsApp = () => {
      if (waLink.value) {
        (void 0).open(waLink.value, "_blank", "noopener,noreferrer");
      }
    };
    const openRelatedDetail = (p) => {
      modalProduct.value = p;
      isModalOpen.value = true;
    };
    useHead(() => {
      if (!product.value) {
        return { title: "Producto no encontrado — Cocholatte Repostero" };
      }
      return {
        title: `${product.value.name} — Cocholatte Repostero`,
        meta: [
          { name: "description", content: product.value.description },
          { property: "og:title", content: `${product.value.name} — Cocholatte Repostero` },
          { property: "og:description", content: product.value.description },
          { property: "og:image", content: images.value[0] || "/images/logo-cocholatte.svg" },
          { property: "og:type", content: "product" }
        ],
        script: [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org/",
              "@type": "Product",
              name: product.value.name,
              description: product.value.description,
              image: images.value,
              offers: {
                "@type": "Offer",
                priceCurrency: "CLP",
                price: product.value.price,
                availability: isSoldOut.value ? "https://schema.org/OutOfStock" : "https://schema.org/InStock"
              }
            })
          }
        ]
      };
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "py-12 sm:py-16 bg-brand-vanilla min-h-screen" }, _attrs))}><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><nav class="flex items-center gap-2 text-xs text-stone-500 mb-8" aria-label="Breadcrumb">`);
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
      _push(`<span>/</span>`);
      _push(ssrRenderComponent_1(_component_NuxtLink, {
        to: "/#productos",
        class: "hover:text-brand-pink transition-colors"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`Productos`);
          } else {
            return [
              vueExports.createTextVNode("Productos")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<span>/</span><span class="text-brand-chocolate font-medium truncate">${ssrInterpolate_1(product.value?.name || "Cargando...")}</span></nav>`);
      if (!product.value) {
        _push(`<div class="text-center py-24 bg-white rounded-3xl p-8 border border-brand-pink-pastel max-w-lg mx-auto"><h2 class="font-serif text-2xl font-bold text-brand-chocolate mb-3">Producto no encontrado</h2><p class="text-sm text-stone-500 mb-6">El producto que buscas ya no está disponible o la dirección no es correcta.</p>`);
        _push(ssrRenderComponent_1(_component_NuxtLink, { to: "/#productos" }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(ssrRenderComponent_1(BaseButton, { variant: "primary" }, {
                default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                  if (_push3) {
                    _push3(`Volver al catálogo`);
                  } else {
                    return [
                      vueExports.createTextVNode("Volver al catálogo")
                    ];
                  }
                }),
                _: 1
              }, _parent2, _scopeId));
            } else {
              return [
                vueExports.createVNode(BaseButton, { variant: "primary" }, {
                  default: vueExports.withCtx(() => [
                    vueExports.createTextVNode("Volver al catálogo")
                  ]),
                  _: 1
                })
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white rounded-4xl p-6 sm:p-10 border border-brand-pink-pastel/60 shadow-soft"><div class="lg:col-span-6 space-y-4"><div class="relative w-full aspect-square rounded-3xl overflow-hidden bg-brand-vanilla border border-brand-pink-pastel/60 shadow-soft"><img${ssrRenderAttr_1("src", images.value[activeImageIndex.value] || "/images/seed/torta-chocolate.svg")}${ssrRenderAttr_1("alt", product.value.name)} class="w-full h-full object-cover"><div class="absolute top-4 left-4">`);
        _push(ssrRenderComponent_1(BaseBadge, {
          variant: product.value.availability === "available" ? "success" : product.value.availability === "made_to_order" ? "warning" : "danger"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate_1(product.value.availability === "available" ? "Disponible" : product.value.availability === "made_to_order" ? "Por encargo" : "Agotado")}`);
            } else {
              return [
                vueExports.createTextVNode(vueExports.toDisplayString(product.value.availability === "available" ? "Disponible" : product.value.availability === "made_to_order" ? "Por encargo" : "Agotado"), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
        if (images.value.length > 1) {
          _push(`<div class="flex items-center gap-3 overflow-x-auto pb-2"><!--[-->`);
          ssrRenderList_1(images.value, (img, idx) => {
            _push(`<button class="${ssrRenderClass_1([activeImageIndex.value === idx ? "border-brand-pink scale-105 shadow-soft" : "border-stone-200 opacity-60 hover:opacity-100", "w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0"])}"><img${ssrRenderAttr_1("src", img)}${ssrRenderAttr_1("alt", product.value.name)} class="w-full h-full object-cover"></button>`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="lg:col-span-6 flex flex-col justify-between text-left space-y-6"><div class="space-y-4">`);
        if (product.value.category) {
          _push(`<p class="text-xs font-semibold uppercase tracking-wider text-brand-pink">${ssrInterpolate_1(product.value.category.name)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<h1 class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate tracking-tight">${ssrInterpolate_1(product.value.name)}</h1><p class="font-serif text-3xl font-bold text-brand-pink-dark">${ssrInterpolate_1(vueExports.unref(formatCLP)(product.value.price))}</p><div class="prose text-stone-600 leading-relaxed font-light pt-2 border-t border-stone-100"><p>${ssrInterpolate_1(product.value.description)}</p></div></div>`);
        if (!isSoldOut.value) {
          _push(`<div class="space-y-6 pt-6 border-t border-stone-100"><div class="flex items-center justify-between"><div><span class="block text-sm font-semibold text-brand-chocolate">Cantidad de unidades</span><span class="text-xs text-stone-500">Mínimo 1 unidad</span></div>`);
          _push(ssrRenderComponent_1(QuantitySelector, {
            modelValue: quantity.value,
            "onUpdate:modelValue": ($event) => quantity.value = $event,
            min: 1,
            max: 99
          }, null, _parent));
          _push(`</div>`);
          _push(ssrRenderComponent_1(BaseTextarea, {
            modelValue: notes.value,
            "onUpdate:modelValue": ($event) => notes.value = $event,
            label: "Observaciones o dedicatoria (opcional)",
            placeholder: "Ej: Es para un cumpleaños, mensaje especial en la tarjeta o entrega con dedicatoria...",
            rows: 3
          }, null, _parent));
          _push(`<div class="rounded-2xl bg-brand-pink-pastel/50 p-5 border border-brand-pink-pastel flex items-center justify-between"><div><span class="block text-xs font-semibold uppercase tracking-wider text-brand-chocolate">Total referencial</span><span class="text-[11px] text-stone-500">El pago se coordina directamente por WhatsApp</span></div><span class="font-serif text-3xl font-bold text-brand-chocolate">${ssrInterpolate_1(vueExports.unref(formatCLP)(totalReferencial.value))}</span></div>`);
          _push(ssrRenderComponent_1(BaseButton, {
            variant: "primary",
            size: "lg",
            block: "",
            onClick: openWhatsApp
          }, {
            default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg class="h-5 w-5 fill-current mr-2" viewBox="0 0 24 24"${_scopeId}><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"${_scopeId}></path></svg> Pedir por WhatsApp (${ssrInterpolate_1(vueExports.unref(formatCLP)(totalReferencial.value))}) `);
              } else {
                return [
                  (vueExports.openBlock(), vueExports.createBlock("svg", {
                    class: "h-5 w-5 fill-current mr-2",
                    viewBox: "0 0 24 24"
                  }, [
                    vueExports.createVNode("path", { d: "M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" })
                  ])),
                  vueExports.createTextVNode(" Pedir por WhatsApp (" + vueExports.toDisplayString(vueExports.unref(formatCLP)(totalReferencial.value)) + ") ", 1)
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`</div>`);
        } else {
          _push(`<div class="rounded-2xl bg-rose-50 p-6 border border-rose-200 text-center"><p class="font-serif text-lg font-bold text-rose-800">Producto agotado temporalmente</p><p class="text-xs text-rose-600 mt-1">Vuelve a consultar pronto o revisa nuestras otras delicias.</p></div>`);
        }
        _push(`</div></div>`);
      }
      if (relatedProducts.value.length > 0) {
        _push(`<div class="mt-20"><h3 class="font-serif text-2xl font-bold text-brand-chocolate mb-8 text-left"> Otras delicias que te encantarán </h3><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"><!--[-->`);
        ssrRenderList_1(relatedProducts.value, (p) => {
          _push(ssrRenderComponent_1(ProductCard, {
            key: p.id,
            product: p,
            onOpenDetail: openRelatedDetail
          }, null, _parent));
        });
        _push(`<!--]--></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      _push(ssrRenderComponent_1(ProductDetailModal, {
        modelValue: isModalOpen.value,
        "onUpdate:modelValue": ($event) => isModalOpen.value = $event,
        product: modalProduct.value
      }, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/productos/[slug].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=_slug_-WP7whh9z.mjs.map
