import { v as vueExports, d as ssrRenderAttrs_1, f as ssrRenderAttr_1, g as ssrInterpolate_1, j as ssrIncludeBooleanAttr, h as ssrRenderClass_1, e as ssrRenderList_1 } from '../routes/renderer.mjs';

const _sfc_main$1 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseSelect",
  __ssrInlineRender: true,
  props: {
    modelValue: { default: "" },
    label: {},
    error: { default: "" },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    options: {},
    placeholder: { default: "Selecciona una opción" },
    id: { default: () => `select-${Math.random().toString(36).substring(2, 9)}` }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "w-full text-left" }, _attrs))}>`);
      if (__props.label) {
        _push(`<label${ssrRenderAttr_1("for", __props.id)} class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">${ssrInterpolate_1(__props.label)} `);
        if (__props.required) {
          _push(`<span class="text-brand-pink">*</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</label>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="relative"><select${ssrRenderAttr_1("id", __props.id)}${ssrRenderAttr_1("value", __props.modelValue)}${ssrIncludeBooleanAttr(__props.disabled) ? " disabled" : ""}${ssrIncludeBooleanAttr(__props.required) ? " required" : ""} class="${ssrRenderClass_1([[
        __props.error ? "border-rose-400 bg-rose-50/40 focus:ring-rose-400" : "border-stone-200 hover:border-brand-pink-light",
        __props.disabled ? "opacity-60 bg-stone-100 cursor-not-allowed" : "cursor-pointer"
      ], "block w-full appearance-none rounded-2xl border px-4 py-3 pr-10 text-sm text-brand-chocolate transition-colors focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent bg-white/90"])}"><option value="" disabled>${ssrInterpolate_1(__props.placeholder)}</option><!--[-->`);
      ssrRenderList_1(__props.options, (opt) => {
        _push(`<option${ssrRenderAttr_1("value", opt.value)}>${ssrInterpolate_1(opt.label)}</option>`);
      });
      _push(`<!--]--></select><div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-500"><svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></div></div>`);
      if (__props.error) {
        _push(`<p class="mt-1.5 text-xs text-rose-500 font-medium">${ssrInterpolate_1(__props.error)}</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseSelect.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const BaseSelect = Object.assign(_sfc_main$1, { __name: "BaseSelect" });
const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "ImageUploader",
  __ssrInlineRender: true,
  props: {
    modelValue: { default: "" },
    label: { default: "Fotografía" },
    maxSizeMb: { default: 5 },
    bucket: { default: "products" },
    hint: { default: "Formatos soportados: JPG, PNG o WebP. Máximo 5 MB." },
    disabled: { type: Boolean, default: false }
  },
  emits: ["update:modelValue", "file-selected"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    vueExports.ref(null);
    const previewUrl = vueExports.ref(props.modelValue || "");
    const isDragging = vueExports.ref(false);
    const errorMessage = vueExports.ref("");
    const isProcessing = vueExports.ref(false);
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "w-full text-left" }, _attrs))}>`);
      if (__props.label) {
        _push(`<label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">${ssrInterpolate_1(__props.label)}</label>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="${ssrRenderClass_1([[
        isDragging.value ? "border-brand-pink bg-brand-pink-pastel/50" : "border-stone-200 hover:border-brand-pink-light bg-brand-vanilla/40",
        __props.disabled ? "opacity-50 cursor-not-allowed" : ""
      ], "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all cursor-pointer overflow-hidden group min-h-[160px]"])}"><input type="file" accept="image/jpeg,image/png,image/webp" class="hidden"${ssrIncludeBooleanAttr(__props.disabled) ? " disabled" : ""}>`);
      if (previewUrl.value) {
        _push(`<div class="relative w-full flex flex-col items-center"><div class="relative max-h-48 rounded-xl overflow-hidden shadow-soft mb-3 border border-brand-pink-pastel"><img${ssrRenderAttr_1("src", previewUrl.value)} alt="Vista previa" class="max-h-48 w-auto object-cover rounded-xl transition-transform group-hover:scale-105"><button type="button" class="absolute top-2 right-2 rounded-full bg-rose-500/90 text-white p-1.5 shadow-md hover:bg-rose-600 transition-colors" title="Quitar imagen"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><p class="text-xs text-brand-pink-dark font-medium">Haz clic para cambiar la fotografía</p></div>`);
      } else {
        _push(`<div class="flex flex-col items-center justify-center text-center p-4"><div class="mb-3 rounded-full bg-brand-pink-pastel p-3 text-brand-pink group-hover:scale-110 transition-transform"><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div><p class="text-sm font-medium text-brand-chocolate"> Toca o arrastra una foto aquí </p><p class="text-xs text-stone-500 mt-1">${ssrInterpolate_1(__props.hint)}</p></div>`);
      }
      if (isProcessing.value) {
        _push(`<div class="absolute inset-0 bg-white/80 backdrop-blur-xs flex items-center justify-center"><div class="animate-spin rounded-full h-8 w-8 border-2 border-brand-pink border-t-transparent"></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      if (errorMessage.value) {
        _push(`<p class="mt-1.5 text-xs text-rose-500 font-medium">${ssrInterpolate_1(errorMessage.value)}</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/ImageUploader.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const ImageUploader = Object.assign(_sfc_main, { __name: "BaseImageUploader" });

export { BaseSelect as B, ImageUploader as I };
//# sourceMappingURL=ImageUploader-Dxh-HwdV.mjs.map
