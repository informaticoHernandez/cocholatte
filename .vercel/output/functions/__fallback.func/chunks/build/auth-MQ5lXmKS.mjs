import { _ as _imports_0 } from './_virtual_public-47AQPY-D.mjs';
import { B as BaseToast } from './BaseToast-BjT4j8cW.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, f as ssrRenderAttr_1, l as ssrRenderSlot_1, a as ssrRenderComponent_1 } from '../routes/renderer.mjs';
import './useToast-Dtb1udvd.mjs';
import './server.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import '@supabase/ssr';
import '../_/shared.cjs.prod.mjs';
import 'node:stream';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';

const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "auth",
  __ssrInlineRender: true,
  setup(__props) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "min-h-screen bg-gradient-to-b from-brand-vanilla via-brand-pink-pastel/20 to-brand-vanilla flex flex-col justify-center py-12 sm:px-6 lg:px-8" }, _attrs))}><div class="sm:mx-auto sm:w-full sm:max-w-md text-center"><div class="mx-auto w-20 h-20 rounded-full bg-brand-pink p-1.5 shadow-soft overflow-hidden mb-4"><img${ssrRenderAttr_1("src", _imports_0)} alt="Cocholatte Repostero" class="w-full h-full object-contain"></div><h2 class="font-serif text-3xl font-bold tracking-tight text-brand-chocolate"> Cocholatte Repostero </h2><p class="mt-1 text-xs uppercase tracking-widest text-brand-pink font-semibold"> Panel de Administración </p></div><div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4"><div class="bg-white py-8 px-6 shadow-modal rounded-4xl sm:px-10 border border-brand-pink-pastel/60">`);
      ssrRenderSlot_1(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div></div>`);
      _push(ssrRenderComponent_1(BaseToast, null, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/auth.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=auth-MQ5lXmKS.mjs.map
