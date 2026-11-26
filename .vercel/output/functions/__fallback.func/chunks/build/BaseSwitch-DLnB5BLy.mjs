import { defineComponent, mergeProps, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderAttr, ssrIncludeBooleanAttr, ssrRenderClass } from 'vue/server-renderer';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "BaseSwitch",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Boolean, default: false },
    label: { default: "" },
    description: { default: "" },
    disabled: { type: Boolean, default: false }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "flex items-center justify-between select-none py-1" }, _attrs))}>`);
      if (__props.label || __props.description) {
        _push(`<div class="mr-4">`);
        if (__props.label) {
          _push(`<span class="block text-sm font-medium text-brand-chocolate">${ssrInterpolate(__props.label)}</span>`);
        } else {
          _push(`<!---->`);
        }
        if (__props.description) {
          _push(`<span class="block text-xs text-stone-500">${ssrInterpolate(__props.description)}</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button type="button" role="switch"${ssrRenderAttr("aria-checked", __props.modelValue)}${ssrIncludeBooleanAttr(__props.disabled) ? " disabled" : ""} class="${ssrRenderClass([[
        __props.modelValue ? "bg-brand-pink" : "bg-stone-300",
        __props.disabled ? "opacity-50 cursor-not-allowed" : ""
      ], "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-pink focus:ring-offset-2"])}"><span aria-hidden="true" class="${ssrRenderClass([__props.modelValue ? "translate-x-5" : "translate-x-0", "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"])}"></span></button></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseSwitch.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const BaseSwitch = Object.assign(_sfc_main, { __name: "BaseSwitch" });

export { BaseSwitch as B };
//# sourceMappingURL=BaseSwitch-DLnB5BLy.mjs.map
