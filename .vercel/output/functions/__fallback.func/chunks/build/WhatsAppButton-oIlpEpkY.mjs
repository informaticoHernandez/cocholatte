import { g as getWhatsAppLink } from './whatsapp-zUWhdUUQ.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, f as ssrRenderAttr_1, l as ssrRenderSlot_1 } from '../routes/renderer.mjs';

const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "WhatsAppButton",
  __ssrInlineRender: true,
  props: {
    phone: { default: "" },
    message: { default: "¡Hola Cocholatte! Me gustaría consultar por sus delicias artesanales 🍰" },
    floating: { type: Boolean, default: false }
  },
  setup(__props) {
    const props = __props;
    const waLink = vueExports.computed(() => {
      return getWhatsAppLink(props.phone, props.message);
    });
    return (_ctx, _push, _parent, _attrs) => {
      if (__props.floating) {
        _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "fixed bottom-6 right-6 z-40" }, _attrs))}>`);
        if (waLink.value) {
          _push(`<a${ssrRenderAttr_1("href", waLink.value)} target="_blank" rel="noopener noreferrer" class="group flex items-center gap-3 rounded-full bg-emerald-500 p-3.5 text-white shadow-lg hover:bg-emerald-600 hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95" aria-label="Contactar por WhatsApp"><svg class="h-7 w-7 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"></path></svg><span class="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-xs pr-1"> ¿Hablemos? </span></a>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else if (waLink.value) {
        _push(`<a${ssrRenderAttrs_1(vueExports.mergeProps({
          href: waLink.value,
          target: "_blank",
          rel: "noopener noreferrer",
          class: "inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-medium text-white shadow-soft hover:bg-emerald-600 hover:shadow-soft-hover transition-all active:scale-95 select-none"
        }, _attrs))}><svg class="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"></path></svg>`);
        ssrRenderSlot_1(_ctx.$slots, "default", {}, () => {
          _push(`Pedir por WhatsApp`);
        }, _push, _parent);
        _push(`</a>`);
      } else {
        _push(`<button${ssrRenderAttrs_1(vueExports.mergeProps({
          type: "button",
          disabled: "",
          class: "inline-flex items-center justify-center gap-2 rounded-full bg-stone-300 px-5 py-2.5 text-sm font-medium text-stone-500 cursor-not-allowed select-none"
        }, _attrs))}> WhatsApp no configurado </button>`);
      }
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/WhatsAppButton.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const WhatsAppButton = Object.assign(_sfc_main, { __name: "BaseWhatsAppButton" });

export { WhatsAppButton as W };
//# sourceMappingURL=WhatsAppButton-oIlpEpkY.mjs.map
