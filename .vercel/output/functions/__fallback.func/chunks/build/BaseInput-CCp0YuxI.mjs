import { defineComponent, mergeProps, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrInterpolate, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "BaseInput",
  __ssrInlineRender: true,
  props: {
    modelValue: { default: "" },
    label: {},
    type: { default: "text" },
    placeholder: { default: "" },
    error: { default: "" },
    hint: { default: "" },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    id: { default: () => `input-${Math.random().toString(36).substring(2, 9)}` }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "w-full text-left" }, _attrs))}>`);
      if (__props.label) {
        _push(`<label${ssrRenderAttr("for", __props.id)} class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">${ssrInterpolate(__props.label)} `);
        if (__props.required) {
          _push(`<span class="text-brand-pink">*</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</label>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="relative rounded-2xl shadow-sm"><input${ssrRenderAttr("id", __props.id)}${ssrRenderAttr("type", __props.type)}${ssrRenderAttr("value", __props.modelValue)}${ssrRenderAttr("placeholder", __props.placeholder)}${ssrIncludeBooleanAttr(__props.disabled) ? " disabled" : ""}${ssrIncludeBooleanAttr(__props.required) ? " required" : ""} class="${ssrRenderClass([[
        __props.error ? "border-rose-400 bg-rose-50/40 focus:ring-rose-400" : "border-stone-200 hover:border-brand-pink-light",
        __props.disabled ? "opacity-60 bg-stone-100 cursor-not-allowed" : ""
      ], "block w-full rounded-2xl border px-4 py-3 text-sm text-brand-chocolate transition-colors placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent bg-white/90"])}"></div>`);
      if (__props.error) {
        _push(`<p class="mt-1.5 text-xs text-rose-500 font-medium">${ssrInterpolate(__props.error)}</p>`);
      } else if (__props.hint) {
        _push(`<p class="mt-1.5 text-xs text-stone-500">${ssrInterpolate(__props.hint)}</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseInput.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const BaseInput = Object.assign(_sfc_main, { __name: "BaseInput" });

export { BaseInput as B };
//# sourceMappingURL=BaseInput-CCp0YuxI.mjs.map
