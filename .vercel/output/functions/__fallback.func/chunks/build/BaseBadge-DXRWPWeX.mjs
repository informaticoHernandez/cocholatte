import { v as vueExports, d as ssrRenderAttrs_1, l as ssrRenderSlot_1 } from '../routes/renderer.mjs';

const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseBadge",
  __ssrInlineRender: true,
  props: {
    variant: { default: "pink" },
    size: { default: "md" }
  },
  setup(__props) {
    const props = __props;
    const variantClasses = vueExports.computed(() => {
      switch (props.variant) {
        case "pink":
          return "bg-brand-pink-pastel text-brand-pink-dark border border-brand-pink/30";
        case "success":
          return "bg-emerald-50 text-emerald-700 border border-emerald-200";
        case "warning":
          return "bg-amber-50 text-amber-700 border border-amber-200";
        case "danger":
          return "bg-rose-50 text-rose-700 border border-rose-200";
        case "chocolate":
          return "bg-brand-chocolate text-brand-vanilla border border-brand-chocolate";
        case "neutral":
        default:
          return "bg-stone-100 text-stone-700 border border-stone-200";
      }
    });
    const sizeClasses = vueExports.computed(() => {
      switch (props.size) {
        case "sm":
          return "px-2 py-0.5 text-[11px] font-medium rounded-full";
        case "md":
        default:
          return "px-3 py-1 text-xs font-medium rounded-full";
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<span${ssrRenderAttrs_1(vueExports.mergeProps({
        class: ["inline-flex items-center gap-1.5 transition-colors select-none font-sans", [variantClasses.value, sizeClasses.value]]
      }, _attrs))}>`);
      ssrRenderSlot_1(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</span>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseBadge.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const BaseBadge = Object.assign(_sfc_main, { __name: "BaseBadge" });

export { BaseBadge as B };
//# sourceMappingURL=BaseBadge-DXRWPWeX.mjs.map
