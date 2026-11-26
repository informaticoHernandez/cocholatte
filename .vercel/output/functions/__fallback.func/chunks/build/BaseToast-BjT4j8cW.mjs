import { u as useToast } from './useToast-Dtb1udvd.mjs';
import { v as vueExports, k as ssrRenderTeleport_1, e as ssrRenderList_1, h as ssrRenderClass_1, g as ssrInterpolate_1 } from '../routes/renderer.mjs';

const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseToast",
  __ssrInlineRender: true,
  setup(__props) {
    const { toasts } = useToast();
    return (_ctx, _push, _parent, _attrs) => {
      ssrRenderTeleport_1(_push, (_push2) => {
        _push2(`<div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"><!--[-->`);
        ssrRenderList_1(vueExports.unref(toasts), (toast) => {
          _push2(`<div class="${ssrRenderClass_1([[
            toast.type === "success" ? "bg-emerald-50/95 border-emerald-200 text-emerald-900" : toast.type === "error" ? "bg-rose-50/95 border-rose-200 text-rose-900" : toast.type === "warning" ? "bg-amber-50/95 border-amber-200 text-amber-900" : "bg-white/95 border-brand-pink-pastel text-brand-chocolate"
          ], "pointer-events-auto flex items-start gap-3 rounded-2xl p-4 shadow-lg border backdrop-blur-md transition-all"])}"><div class="flex-1 text-xs">`);
          if (toast.title) {
            _push2(`<h5 class="font-bold text-sm mb-0.5">${ssrInterpolate_1(toast.title)}</h5>`);
          } else {
            _push2(`<!---->`);
          }
          _push2(`<p class="leading-relaxed">${ssrInterpolate_1(toast.message)}</p></div><button class="p-1 rounded-full text-stone-400 hover:text-stone-700 transition-colors"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div>`);
        });
        _push2(`<!--]--></div>`);
      }, "body", false, _parent);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseToast.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const BaseToast = Object.assign(_sfc_main, { __name: "BaseToast" });

export { BaseToast as B };
//# sourceMappingURL=BaseToast-BjT4j8cW.mjs.map
