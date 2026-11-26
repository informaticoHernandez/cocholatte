import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { v as vueExports, a as ssrRenderComponent_1, g as ssrInterpolate_1, k as ssrRenderTeleport_1, h as ssrRenderClass_1, l as ssrRenderSlot_1 } from '../routes/renderer.mjs';

const _sfc_main$1 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseModal",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Boolean, default: false },
    title: { default: "" },
    maxWidth: { default: "md" }
  },
  emits: ["update:modelValue", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    vueExports.watch(
      () => props.modelValue,
      (val) => {
      }
    );
    const maxWidthClass = vueExports.computed(() => {
      switch (props.maxWidth) {
        case "sm":
          return "max-w-sm";
        case "lg":
          return "max-w-xl";
        case "xl":
          return "max-w-2xl";
        case "2xl":
          return "max-w-3xl";
        case "md":
        default:
          return "max-w-md";
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      ssrRenderTeleport_1(_push, (_push2) => {
        if (__props.modelValue) {
          _push2(`<div class="fixed inset-0 z-50 overflow-y-auto bg-brand-chocolate/40 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center">`);
          if (__props.modelValue) {
            _push2(`<div class="${ssrRenderClass_1([vueExports.unref(maxWidthClass), "relative w-full overflow-hidden rounded-3xl bg-white shadow-modal border border-brand-pink-pastel/60 text-brand-chocolate"])}" role="dialog" aria-modal="true"><div class="flex items-center justify-between border-b border-stone-100 px-6 py-4"><h3 class="font-serif text-xl font-bold text-brand-chocolate">`);
            ssrRenderSlot_1(_ctx.$slots, "title", {}, () => {
              _push2(`${ssrInterpolate_1(__props.title)}`);
            }, _push2, _parent);
            _push2(`</h3><button class="rounded-full p-2 text-stone-400 hover:bg-brand-pink-pastel/50 hover:text-brand-chocolate transition-colors" aria-label="Cerrar modal"><svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div><div class="p-6 max-h-[75vh] overflow-y-auto">`);
            ssrRenderSlot_1(_ctx.$slots, "default", {}, null, _push2, _parent);
            _push2(`</div>`);
            if (_ctx.$slots.footer) {
              _push2(`<div class="border-t border-stone-100 bg-brand-vanilla/40 px-6 py-4 flex justify-end gap-3">`);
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
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseModal.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const BaseModal = Object.assign(_sfc_main$1, { __name: "BaseModal" });
const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseConfirmDialog",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Boolean, default: false },
    title: { default: "¿Confirmar acción?" },
    message: { default: "¿Estás seguro de continuar con esta operación?" },
    confirmText: { default: "Confirmar" },
    cancelText: { default: "Cancelar" },
    variant: { default: "danger" },
    loading: { type: Boolean, default: false }
  },
  emits: ["update:modelValue", "confirm", "cancel"],
  setup(__props, { emit: __emit }) {
    const emit = __emit;
    const onCancel = () => {
      emit("update:modelValue", false);
      emit("cancel");
    };
    const onConfirm = () => {
      emit("confirm");
    };
    return (_ctx, _push, _parent, _attrs) => {
      _push(ssrRenderComponent_1(BaseModal, vueExports.mergeProps({
        "model-value": __props.modelValue,
        title: __props.title,
        "max-width": "sm",
        "onUpdate:modelValue": ($event) => _ctx.$emit("update:modelValue", $event)
      }, _attrs), {
        footer: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent_1(BaseButton, {
              variant: "ghost",
              size: "sm",
              onClick: onCancel,
              disabled: __props.loading
            }, {
              default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(`${ssrInterpolate_1(__props.cancelText)}`);
                } else {
                  return [
                    vueExports.createTextVNode(vueExports.toDisplayString(__props.cancelText), 1)
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
            _push2(ssrRenderComponent_1(BaseButton, {
              variant: __props.variant,
              size: "sm",
              loading: __props.loading,
              onClick: onConfirm
            }, {
              default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(`${ssrInterpolate_1(__props.confirmText)}`);
                } else {
                  return [
                    vueExports.createTextVNode(vueExports.toDisplayString(__props.confirmText), 1)
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
          } else {
            return [
              vueExports.createVNode(BaseButton, {
                variant: "ghost",
                size: "sm",
                onClick: onCancel,
                disabled: __props.loading
              }, {
                default: vueExports.withCtx(() => [
                  vueExports.createTextVNode(vueExports.toDisplayString(__props.cancelText), 1)
                ]),
                _: 1
              }, 8, ["disabled"]),
              vueExports.createVNode(BaseButton, {
                variant: __props.variant,
                size: "sm",
                loading: __props.loading,
                onClick: onConfirm
              }, {
                default: vueExports.withCtx(() => [
                  vueExports.createTextVNode(vueExports.toDisplayString(__props.confirmText), 1)
                ]),
                _: 1
              }, 8, ["variant", "loading"])
            ];
          }
        }),
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<div class="py-2"${_scopeId}><p class="text-sm text-stone-600 leading-relaxed"${_scopeId}>${ssrInterpolate_1(__props.message)}</p></div>`);
          } else {
            return [
              vueExports.createVNode("div", { class: "py-2" }, [
                vueExports.createVNode("p", { class: "text-sm text-stone-600 leading-relaxed" }, vueExports.toDisplayString(__props.message), 1)
              ])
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseConfirmDialog.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const BaseConfirmDialog = Object.assign(_sfc_main, { __name: "BaseConfirmDialog" });

export { BaseConfirmDialog as B, BaseModal as a };
//# sourceMappingURL=BaseConfirmDialog-DyDOZmH4.mjs.map
