import { f as formatCLP } from './currency-D6Y8HxeD.mjs';
import { B as BaseBadge } from './BaseBadge-DXRWPWeX.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { b as buildWhatsAppOrderMessage, g as getWhatsAppLink } from './whatsapp-zUWhdUUQ.mjs';
import { u as useSiteSettings } from './useSiteSettings-B7hCZIPh.mjs';
import { B as BaseTextarea } from './BaseTextarea-0rDpcIX8.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, f as ssrRenderAttr_1, h as ssrRenderClass_1, a as ssrRenderComponent_1, g as ssrInterpolate_1, e as ssrRenderList_1, j as ssrIncludeBooleanAttr, k as ssrRenderTeleport_1, l as ssrRenderSlot_1 } from '../routes/renderer.mjs';

const _sfc_main$3 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "ProductCard",
  __ssrInlineRender: true,
  props: {
    product: {}
  },
  emits: ["open-detail"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const availabilityBadge = vueExports.computed(() => {
      switch (props.product.availability) {
        case "available":
          return { variant: "success", text: "Disponible" };
        case "made_to_order":
          return { variant: "warning", text: "Por encargo" };
        case "sold_out":
          return { variant: "danger", text: "Agotado" };
        default:
          return { variant: "neutral", text: "Consultar" };
      }
    });
    const isSoldOut = vueExports.computed(() => props.product.availability === "sold_out");
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white border border-brand-pink-pastel/60 shadow-soft hover:shadow-soft-hover transition-all duration-300 hover:-translate-y-1.5" }, _attrs))}><div class="relative w-full aspect-square overflow-hidden bg-brand-vanilla cursor-pointer"><img${ssrRenderAttr_1("src", __props.product.image_path || "/images/seed/torta-chocolate.svg")}${ssrRenderAttr_1("alt", __props.product.name)} loading="lazy" class="${ssrRenderClass_1([{ "grayscale opacity-70": isSoldOut.value }, "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"])}"><div class="absolute top-3 left-3">`);
      _push(ssrRenderComponent_1(BaseBadge, {
        variant: availabilityBadge.value.variant,
        size: "sm"
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate_1(availabilityBadge.value.text)}`);
          } else {
            return [
              vueExports.createTextVNode(vueExports.toDisplayString(availabilityBadge.value.text), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div>`);
      if (__props.product.is_featured) {
        _push(`<div class="absolute top-3 right-3">`);
        _push(ssrRenderComponent_1(BaseBadge, {
          variant: "pink",
          size: "sm"
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` ⭐ Destacado `);
            } else {
              return [
                vueExports.createTextVNode(" ⭐ Destacado ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      if (isSoldOut.value) {
        _push(`<div class="absolute inset-0 bg-brand-chocolate/40 backdrop-blur-[2px] flex items-center justify-center p-4"><span class="rounded-full bg-white/90 px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-rose-700 shadow-md"> Agotado temporalmente </span></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="flex flex-1 flex-col justify-between p-5 text-left"><div>`);
      if (__props.product.category) {
        _push(`<p class="text-[11px] font-semibold uppercase tracking-wider text-brand-pink mb-1">${ssrInterpolate_1(__props.product.category.name)}</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<h3 class="font-serif text-lg font-bold text-brand-chocolate line-clamp-1 group-hover:text-brand-pink-dark transition-colors cursor-pointer">${ssrInterpolate_1(__props.product.name)}</h3><p class="mt-1 text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">${ssrInterpolate_1(__props.product.description)}</p></div><div class="mt-4 flex items-center justify-between pt-3 border-t border-brand-pink-pastel/40"><div><span class="text-[10px] uppercase tracking-wider text-stone-400 block font-medium">Precio</span><span class="font-serif text-lg sm:text-xl font-bold text-brand-chocolate">${ssrInterpolate_1(vueExports.unref(formatCLP)(__props.product.price))}</span></div>`);
      _push(ssrRenderComponent_1(BaseButton, {
        variant: "outline",
        size: "sm",
        disabled: isSoldOut.value,
        onClick: ($event) => emit("open-detail", __props.product)
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate_1(isSoldOut.value ? "Agotado" : "Pedir")}`);
          } else {
            return [
              vueExports.createTextVNode(vueExports.toDisplayString(isSoldOut.value ? "Agotado" : "Pedir"), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></div></div>`);
    };
  }
});
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/ProductCard.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const ProductCard = Object.assign(_sfc_main$3, { __name: "PublicProductCard" });
const _sfc_main$2 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseDrawer",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Boolean, default: false },
    title: { default: "" }
  },
  emits: ["update:modelValue", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    vueExports.watch(
      () => props.modelValue,
      (val) => {
      }
    );
    return (_ctx, _push, _parent, _attrs) => {
      ssrRenderTeleport_1(_push, (_push2) => {
        if (__props.modelValue) {
          _push2(`<div class="fixed inset-0 z-50 bg-brand-chocolate/40 backdrop-blur-sm">`);
          if (__props.modelValue) {
            _push2(`<div class="fixed bottom-0 left-0 right-0 max-h-[92vh] md:max-h-full md:top-0 md:bottom-0 md:right-0 md:left-auto md:w-[480px] bg-white rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none shadow-modal border-t md:border-l md:border-t-0 border-brand-pink-pastel/50 flex flex-col overflow-hidden text-brand-chocolate"><div class="md:hidden flex justify-center pt-3 pb-1"><div class="h-1.5 w-12 rounded-full bg-stone-300"></div></div><div class="flex items-center justify-between border-b border-stone-100 px-6 py-4"><h3 class="font-serif text-xl font-bold text-brand-chocolate">`);
            ssrRenderSlot_1(_ctx.$slots, "title", {}, () => {
              _push2(`${ssrInterpolate_1(__props.title)}`);
            }, _push2, _parent);
            _push2(`</h3><button class="rounded-full p-2 text-stone-400 hover:bg-brand-pink-pastel/50 hover:text-brand-chocolate transition-colors" aria-label="Cerrar"><svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><div class="flex-1 overflow-y-auto p-6">`);
            ssrRenderSlot_1(_ctx.$slots, "default", {}, null, _push2, _parent);
            _push2(`</div>`);
            if (_ctx.$slots.footer) {
              _push2(`<div class="border-t border-stone-100 bg-brand-vanilla/40 px-6 py-4">`);
              ssrRenderSlot_1(_ctx.$slots, "footer", {}, null, _push2, _parent);
              _push2(`</div>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`</div>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`</div>`);
        } else {
          _push2(`<!---->`);
        }
      }, "body", false, _parent);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseDrawer.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const BaseDrawer = Object.assign(_sfc_main$2, { __name: "BaseDrawer" });
const _sfc_main$1 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "QuantitySelector",
  __ssrInlineRender: true,
  props: {
    modelValue: { default: 1 },
    min: { default: 1 },
    max: { default: 99 },
    disabled: { type: Boolean, default: false }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "inline-flex items-center rounded-full border border-brand-pink-pastel bg-brand-vanilla/60 p-1 shadow-sm select-none" }, _attrs))}><button type="button"${ssrIncludeBooleanAttr(__props.disabled || __props.modelValue <= __props.min) ? " disabled" : ""} class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-chocolate shadow-sm hover:bg-brand-pink-pastel hover:text-brand-pink-dark disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95" aria-label="Disminuir cantidad"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20 12H4"></path></svg></button><span class="w-10 text-center font-serif text-base font-bold text-brand-chocolate">${ssrInterpolate_1(__props.modelValue)}</span><button type="button"${ssrIncludeBooleanAttr(__props.disabled || __props.modelValue >= __props.max) ? " disabled" : ""} class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-pink text-white shadow-sm hover:bg-brand-pink-dark disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95" aria-label="Aumentar cantidad"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path></svg></button></div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/QuantitySelector.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const QuantitySelector = Object.assign(_sfc_main$1, { __name: "BaseQuantitySelector" });
const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "ProductDetailModal",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Boolean, default: false },
    product: { default: null }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const { settings } = useSiteSettings();
    const quantity = vueExports.ref(1);
    const notes = vueExports.ref("");
    const activeImageIndex = vueExports.ref(0);
    vueExports.watch(
      () => props.product,
      () => {
        quantity.value = 1;
        notes.value = "";
        activeImageIndex.value = 0;
      }
    );
    const images = vueExports.computed(() => {
      if (!props.product) return [];
      const list = [];
      if (props.product.image_path) {
        list.push(props.product.image_path);
      }
      if (props.product.additional_images && Array.isArray(props.product.additional_images)) {
        props.product.additional_images.forEach((img) => {
          if (img && !list.includes(img)) list.push(img);
        });
      }
      return list.length > 0 ? list : ["/images/seed/torta-chocolate.svg"];
    });
    const totalReferencial = vueExports.computed(() => {
      if (!props.product) return 0;
      return props.product.price * quantity.value;
    });
    const isSoldOut = vueExports.computed(() => props.product?.availability === "sold_out");
    const waLink = vueExports.computed(() => {
      if (!props.product || isSoldOut.value) return "";
      const message = buildWhatsAppOrderMessage({
        productName: props.product.name,
        quantity: quantity.value,
        unitPrice: props.product.price,
        notes: notes.value
      });
      return getWhatsAppLink(settings.value.whatsapp_number, message);
    });
    const openWhatsApp = () => {
      if (waLink.value) {
        (void 0).open(waLink.value, "_blank", "noopener,noreferrer");
      }
    };
    return (_ctx, _push, _parent, _attrs) => {
      _push(ssrRenderComponent_1(BaseDrawer, vueExports.mergeProps({
        "model-value": __props.modelValue,
        "onUpdate:modelValue": ($event) => emit("update:modelValue", $event)
      }, _attrs), {
        footer: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            if (__props.product) {
              _push2(`<div${_scopeId}>`);
              if (isSoldOut.value) {
                _push2(`<div class="text-center py-2"${_scopeId}><p class="text-sm font-medium text-rose-600"${_scopeId}>Este producto se encuentra temporalmente agotado.</p></div>`);
              } else {
                _push2(ssrRenderComponent_1(BaseButton, {
                  variant: "primary",
                  size: "lg",
                  block: "",
                  onClick: openWhatsApp
                }, {
                  default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                    if (_push3) {
                      _push3(`<svg class="h-5 w-5 fill-current mr-2" viewBox="0 0 24 24"${_scopeId2}><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"${_scopeId2}></path></svg> Pedir por WhatsApp (${ssrInterpolate_1(vueExports.unref(formatCLP)(totalReferencial.value))}) `);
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
                }, _parent2, _scopeId));
              }
              _push2(`</div>`);
            } else {
              _push2(`<!---->`);
            }
          } else {
            return [
              __props.product ? (vueExports.openBlock(), vueExports.createBlock("div", { key: 0 }, [
                isSoldOut.value ? (vueExports.openBlock(), vueExports.createBlock("div", {
                  key: 0,
                  class: "text-center py-2"
                }, [
                  vueExports.createVNode("p", { class: "text-sm font-medium text-rose-600" }, "Este producto se encuentra temporalmente agotado.")
                ])) : (vueExports.openBlock(), vueExports.createBlock(BaseButton, {
                  key: 1,
                  variant: "primary",
                  size: "lg",
                  block: "",
                  onClick: openWhatsApp
                }, {
                  default: vueExports.withCtx(() => [
                    (vueExports.openBlock(), vueExports.createBlock("svg", {
                      class: "h-5 w-5 fill-current mr-2",
                      viewBox: "0 0 24 24"
                    }, [
                      vueExports.createVNode("path", { d: "M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" })
                    ])),
                    vueExports.createTextVNode(" Pedir por WhatsApp (" + vueExports.toDisplayString(vueExports.unref(formatCLP)(totalReferencial.value)) + ") ", 1)
                  ]),
                  _: 1
                }))
              ])) : vueExports.createCommentVNode("", true)
            ];
          }
        }),
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            if (__props.product) {
              _push2(`<div class="space-y-6 text-left"${_scopeId}><div class="relative w-full aspect-square rounded-3xl overflow-hidden bg-brand-vanilla shadow-soft border border-brand-pink-pastel/60"${_scopeId}><img${ssrRenderAttr_1("src", images.value[activeImageIndex.value] || "/images/seed/torta-chocolate.svg")}${ssrRenderAttr_1("alt", __props.product.name)} class="w-full h-full object-cover transition-all duration-300"${_scopeId}><div class="absolute top-4 left-4"${_scopeId}>`);
              _push2(ssrRenderComponent_1(BaseBadge, {
                variant: __props.product.availability === "available" ? "success" : __props.product.availability === "made_to_order" ? "warning" : "danger"
              }, {
                default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                  if (_push3) {
                    _push3(`${ssrInterpolate_1(__props.product.availability === "available" ? "Disponible" : __props.product.availability === "made_to_order" ? "Por encargo" : "Agotado")}`);
                  } else {
                    return [
                      vueExports.createTextVNode(vueExports.toDisplayString(__props.product.availability === "available" ? "Disponible" : __props.product.availability === "made_to_order" ? "Por encargo" : "Agotado"), 1)
                    ];
                  }
                }),
                _: 1
              }, _parent2, _scopeId));
              _push2(`</div></div>`);
              if (images.value.length > 1) {
                _push2(`<div class="flex items-center gap-2 overflow-x-auto pb-1"${_scopeId}><!--[-->`);
                ssrRenderList_1(images.value, (img, idx) => {
                  _push2(`<button class="${ssrRenderClass_1([activeImageIndex.value === idx ? "border-brand-pink scale-105" : "border-stone-200 opacity-60 hover:opacity-100", "w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0"])}"${_scopeId}><img${ssrRenderAttr_1("src", img)}${ssrRenderAttr_1("alt", __props.product.name)} class="w-full h-full object-cover"${_scopeId}></button>`);
                });
                _push2(`<!--]--></div>`);
              } else {
                _push2(`<!---->`);
              }
              _push2(`<div${_scopeId}>`);
              if (__props.product.category) {
                _push2(`<p class="text-xs font-semibold uppercase tracking-wider text-brand-pink mb-1"${_scopeId}>${ssrInterpolate_1(__props.product.category.name)}</p>`);
              } else {
                _push2(`<!---->`);
              }
              _push2(`<h2 class="font-serif text-2xl font-bold text-brand-chocolate"${_scopeId}>${ssrInterpolate_1(__props.product.name)}</h2><p class="font-serif text-2xl font-bold text-brand-pink-dark mt-2"${_scopeId}>${ssrInterpolate_1(vueExports.unref(formatCLP)(__props.product.price))} <span class="text-xs font-sans text-stone-500 font-normal"${_scopeId}>c/u</span></p></div><div class="prose prose-sm text-stone-600 leading-relaxed font-light"${_scopeId}><p${_scopeId}>${ssrInterpolate_1(__props.product.description)}</p></div>`);
              if (!isSoldOut.value) {
                _push2(`<div class="border-t border-b border-brand-pink-pastel/50 py-4 flex items-center justify-between"${_scopeId}><div${_scopeId}><span class="block text-sm font-semibold text-brand-chocolate"${_scopeId}>Cantidad</span><span class="text-xs text-stone-500"${_scopeId}>Mínimo 1 unidad</span></div>`);
                _push2(ssrRenderComponent_1(QuantitySelector, {
                  modelValue: quantity.value,
                  "onUpdate:modelValue": ($event) => quantity.value = $event,
                  min: 1,
                  max: 99
                }, null, _parent2, _scopeId));
                _push2(`</div>`);
              } else {
                _push2(`<!---->`);
              }
              if (!isSoldOut.value) {
                _push2(`<div${_scopeId}>`);
                _push2(ssrRenderComponent_1(BaseTextarea, {
                  modelValue: notes.value,
                  "onUpdate:modelValue": ($event) => notes.value = $event,
                  label: "Observaciones o dedicatoria (opcional)",
                  placeholder: "Ej: Es para un cumpleaños, mensaje especial en la tarjeta o entrega con dedicatoria...",
                  rows: 3
                }, null, _parent2, _scopeId));
                _push2(`</div>`);
              } else {
                _push2(`<!---->`);
              }
              if (!isSoldOut.value) {
                _push2(`<div class="rounded-2xl bg-brand-pink-pastel/40 p-4 border border-brand-pink-pastel flex items-center justify-between"${_scopeId}><div${_scopeId}><span class="block text-xs font-semibold uppercase tracking-wider text-brand-chocolate"${_scopeId}>Total referencial</span><span class="text-[11px] text-stone-500"${_scopeId}>El pago se coordina por WhatsApp</span></div><div class="text-right"${_scopeId}><span class="font-serif text-2xl font-bold text-brand-chocolate"${_scopeId}>${ssrInterpolate_1(vueExports.unref(formatCLP)(totalReferencial.value))}</span></div></div>`);
              } else {
                _push2(`<!---->`);
              }
              _push2(`</div>`);
            } else {
              _push2(`<!---->`);
            }
          } else {
            return [
              __props.product ? (vueExports.openBlock(), vueExports.createBlock("div", {
                key: 0,
                class: "space-y-6 text-left"
              }, [
                vueExports.createVNode("div", { class: "relative w-full aspect-square rounded-3xl overflow-hidden bg-brand-vanilla shadow-soft border border-brand-pink-pastel/60" }, [
                  vueExports.createVNode("img", {
                    src: images.value[activeImageIndex.value] || "/images/seed/torta-chocolate.svg",
                    alt: __props.product.name,
                    class: "w-full h-full object-cover transition-all duration-300"
                  }, null, 8, ["src", "alt"]),
                  vueExports.createVNode("div", { class: "absolute top-4 left-4" }, [
                    vueExports.createVNode(BaseBadge, {
                      variant: __props.product.availability === "available" ? "success" : __props.product.availability === "made_to_order" ? "warning" : "danger"
                    }, {
                      default: vueExports.withCtx(() => [
                        vueExports.createTextVNode(vueExports.toDisplayString(__props.product.availability === "available" ? "Disponible" : __props.product.availability === "made_to_order" ? "Por encargo" : "Agotado"), 1)
                      ]),
                      _: 1
                    }, 8, ["variant"])
                  ])
                ]),
                images.value.length > 1 ? (vueExports.openBlock(), vueExports.createBlock("div", {
                  key: 0,
                  class: "flex items-center gap-2 overflow-x-auto pb-1"
                }, [
                  (vueExports.openBlock(true), vueExports.createBlock(vueExports.Fragment, null, vueExports.renderList(images.value, (img, idx) => {
                    return vueExports.openBlock(), vueExports.createBlock("button", {
                      key: idx,
                      onClick: ($event) => activeImageIndex.value = idx,
                      class: ["w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0", activeImageIndex.value === idx ? "border-brand-pink scale-105" : "border-stone-200 opacity-60 hover:opacity-100"]
                    }, [
                      vueExports.createVNode("img", {
                        src: img,
                        alt: __props.product.name,
                        class: "w-full h-full object-cover"
                      }, null, 8, ["src", "alt"])
                    ], 10, ["onClick"]);
                  }), 128))
                ])) : vueExports.createCommentVNode("", true),
                vueExports.createVNode("div", null, [
                  __props.product.category ? (vueExports.openBlock(), vueExports.createBlock("p", {
                    key: 0,
                    class: "text-xs font-semibold uppercase tracking-wider text-brand-pink mb-1"
                  }, vueExports.toDisplayString(__props.product.category.name), 1)) : vueExports.createCommentVNode("", true),
                  vueExports.createVNode("h2", { class: "font-serif text-2xl font-bold text-brand-chocolate" }, vueExports.toDisplayString(__props.product.name), 1),
                  vueExports.createVNode("p", { class: "font-serif text-2xl font-bold text-brand-pink-dark mt-2" }, [
                    vueExports.createTextVNode(vueExports.toDisplayString(vueExports.unref(formatCLP)(__props.product.price)) + " ", 1),
                    vueExports.createVNode("span", { class: "text-xs font-sans text-stone-500 font-normal" }, "c/u")
                  ])
                ]),
                vueExports.createVNode("div", { class: "prose prose-sm text-stone-600 leading-relaxed font-light" }, [
                  vueExports.createVNode("p", null, vueExports.toDisplayString(__props.product.description), 1)
                ]),
                !isSoldOut.value ? (vueExports.openBlock(), vueExports.createBlock("div", {
                  key: 1,
                  class: "border-t border-b border-brand-pink-pastel/50 py-4 flex items-center justify-between"
                }, [
                  vueExports.createVNode("div", null, [
                    vueExports.createVNode("span", { class: "block text-sm font-semibold text-brand-chocolate" }, "Cantidad"),
                    vueExports.createVNode("span", { class: "text-xs text-stone-500" }, "Mínimo 1 unidad")
                  ]),
                  vueExports.createVNode(QuantitySelector, {
                    modelValue: quantity.value,
                    "onUpdate:modelValue": ($event) => quantity.value = $event,
                    min: 1,
                    max: 99
                  }, null, 8, ["modelValue", "onUpdate:modelValue"])
                ])) : vueExports.createCommentVNode("", true),
                !isSoldOut.value ? (vueExports.openBlock(), vueExports.createBlock("div", { key: 2 }, [
                  vueExports.createVNode(BaseTextarea, {
                    modelValue: notes.value,
                    "onUpdate:modelValue": ($event) => notes.value = $event,
                    label: "Observaciones o dedicatoria (opcional)",
                    placeholder: "Ej: Es para un cumpleaños, mensaje especial en la tarjeta o entrega con dedicatoria...",
                    rows: 3
                  }, null, 8, ["modelValue", "onUpdate:modelValue"])
                ])) : vueExports.createCommentVNode("", true),
                !isSoldOut.value ? (vueExports.openBlock(), vueExports.createBlock("div", {
                  key: 3,
                  class: "rounded-2xl bg-brand-pink-pastel/40 p-4 border border-brand-pink-pastel flex items-center justify-between"
                }, [
                  vueExports.createVNode("div", null, [
                    vueExports.createVNode("span", { class: "block text-xs font-semibold uppercase tracking-wider text-brand-chocolate" }, "Total referencial"),
                    vueExports.createVNode("span", { class: "text-[11px] text-stone-500" }, "El pago se coordina por WhatsApp")
                  ]),
                  vueExports.createVNode("div", { class: "text-right" }, [
                    vueExports.createVNode("span", { class: "font-serif text-2xl font-bold text-brand-chocolate" }, vueExports.toDisplayString(vueExports.unref(formatCLP)(totalReferencial.value)), 1)
                  ])
                ])) : vueExports.createCommentVNode("", true)
              ])) : vueExports.createCommentVNode("", true)
            ];
          }
        }),
        _: 1
      }, _parent));
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/ProductDetailModal.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const ProductDetailModal = Object.assign(_sfc_main, { __name: "PublicProductDetailModal" });

export { ProductCard as P, QuantitySelector as Q, ProductDetailModal as a };
//# sourceMappingURL=ProductDetailModal-WHTlgqJT.mjs.map
