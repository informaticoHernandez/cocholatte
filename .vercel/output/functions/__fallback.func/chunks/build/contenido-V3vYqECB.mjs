import { u as useSiteContent } from './useSiteContent-DPTaKjOJ.mjs';
import { u as useToast } from './useToast-Dtb1udvd.mjs';
import { B as BaseInput } from './BaseInput-CCp0YuxI.mjs';
import { B as BaseTextarea } from './BaseTextarea-0rDpcIX8.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, h as ssrRenderClass_1, a as ssrRenderComponent_1 } from '../routes/renderer.mjs';
import './useSupabaseClient-DJk5LJy-.mjs';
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
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { contents, updateSection } = useSiteContent();
    const toast = useToast();
    const activeTab = vueExports.ref("hero");
    const isSaving = vueExports.ref(false);
    const heroForm = vueExports.ref({
      title: "",
      subtitle: "",
      button_text: ""
    });
    const aboutForm = vueExports.ref({
      title: "",
      subtitle: "",
      description: ""
    });
    const ordersForm = vueExports.ref({
      title: "",
      subtitle: "",
      anticipation: "",
      delivery_area: "",
      custom_orders: ""
    });
    const contactForm = vueExports.ref({
      title: "",
      subtitle: "",
      description: ""
    });
    vueExports.watch(
      () => contents.value,
      (c) => {
        if (c.hero) {
          heroForm.value = {
            title: c.hero.title || "",
            subtitle: c.hero.subtitle || "",
            button_text: c.hero.button_text || ""
          };
        }
        if (c.about) {
          aboutForm.value = {
            title: c.about.title || "",
            subtitle: c.about.subtitle || "",
            description: c.about.description || ""
          };
        }
        if (c.orders_info) {
          ordersForm.value = {
            title: c.orders_info.title || "",
            subtitle: c.orders_info.subtitle || "",
            anticipation: c.orders_info.additional_data?.anticipation || "",
            delivery_area: c.orders_info.additional_data?.delivery_area || "",
            custom_orders: c.orders_info.additional_data?.custom_orders || ""
          };
        }
        if (c.contact) {
          contactForm.value = {
            title: c.contact.title || "",
            subtitle: c.contact.subtitle || "",
            description: c.contact.description || ""
          };
        }
      },
      { immediate: true, deep: true }
    );
    const saveHero = async () => {
      isSaving.value = true;
      const res = await updateSection("hero", heroForm.value);
      if (res.success) toast.success("Portada actualizada con éxito");
      else toast.error("Error al guardar");
      isSaving.value = false;
    };
    const saveAbout = async () => {
      isSaving.value = true;
      const res = await updateSection("about", aboutForm.value);
      if (res.success) toast.success("Sección Nosotros actualizada");
      else toast.error("Error al guardar");
      isSaving.value = false;
    };
    const saveOrders = async () => {
      isSaving.value = true;
      const res = await updateSection("orders_info", {
        title: ordersForm.value.title,
        subtitle: ordersForm.value.subtitle,
        additional_data: {
          anticipation: ordersForm.value.anticipation,
          delivery_area: ordersForm.value.delivery_area,
          custom_orders: ordersForm.value.custom_orders
        }
      });
      if (res.success) toast.success("Información de pedidos actualizada");
      else toast.error("Error al guardar");
      isSaving.value = false;
    };
    const saveContact = async () => {
      isSaving.value = true;
      const res = await updateSection("contact", contactForm.value);
      if (res.success) toast.success("Información de contacto actualizada");
      else toast.error("Error al guardar");
      isSaving.value = false;
    };
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "max-w-4xl mx-auto space-y-6 text-left" }, _attrs))}><div><h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate"> Mi Sitio Web </h1><p class="text-xs sm:text-sm text-stone-500 mt-1"> Edita visualmente los textos, mensajes y secciones del sitio público sin tocar código </p></div><div class="flex border-b border-stone-200 overflow-x-auto gap-2"><button class="${ssrRenderClass_1([activeTab.value === "hero" ? "border-brand-pink text-brand-pink" : "border-transparent text-stone-500 hover:text-brand-chocolate", "py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"])}"> Portada (Hero) </button><button class="${ssrRenderClass_1([activeTab.value === "about" ? "border-brand-pink text-brand-pink" : "border-transparent text-stone-500 hover:text-brand-chocolate", "py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"])}"> Sobre Nosotros </button><button class="${ssrRenderClass_1([activeTab.value === "orders" ? "border-brand-pink text-brand-pink" : "border-transparent text-stone-500 hover:text-brand-chocolate", "py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"])}"> Información de Pedidos </button><button class="${ssrRenderClass_1([activeTab.value === "contact" ? "border-brand-pink text-brand-pink" : "border-transparent text-stone-500 hover:text-brand-chocolate", "py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"])}"> Contacto </button></div>`);
      if (activeTab.value === "hero") {
        _push(`<div class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6"><h2 class="font-serif text-xl font-bold text-brand-chocolate">Textos de la Portada</h2>`);
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: heroForm.value.title,
          "onUpdate:modelValue": ($event) => heroForm.value.title = $event,
          label: "Título Principal",
          placeholder: "Momentos dulces, hechos con amor.",
          required: ""
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseTextarea, {
          modelValue: heroForm.value.subtitle,
          "onUpdate:modelValue": ($event) => heroForm.value.subtitle = $event,
          label: "Subtítulo / Bajada",
          placeholder: "Descubre nuestras delicias artesanales...",
          rows: 3
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: heroForm.value.button_text,
          "onUpdate:modelValue": ($event) => heroForm.value.button_text = $event,
          label: "Texto del Botón Principal",
          placeholder: "Descubre nuestras delicias"
        }, null, _parent));
        _push(`<div class="flex justify-end pt-4 border-t border-stone-100">`);
        _push(ssrRenderComponent_1(BaseButton, {
          variant: "primary",
          loading: isSaving.value,
          onClick: saveHero
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Guardar Portada `);
            } else {
              return [
                vueExports.createTextVNode(" Guardar Portada ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (activeTab.value === "about") {
        _push(`<div class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6"><h2 class="font-serif text-xl font-bold text-brand-chocolate">Sobre Nosotros</h2>`);
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: aboutForm.value.title,
          "onUpdate:modelValue": ($event) => aboutForm.value.title = $event,
          label: "Título de la Sección",
          placeholder: "Nuestra Pasión Pastelera",
          required: ""
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: aboutForm.value.subtitle,
          "onUpdate:modelValue": ($event) => aboutForm.value.subtitle = $event,
          label: "Subtítulo",
          placeholder: "El arte de endulzar cada celebración con dedicación y calidez"
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseTextarea, {
          modelValue: aboutForm.value.description,
          "onUpdate:modelValue": ($event) => aboutForm.value.description = $event,
          label: "Historia / Descripción",
          rows: 6
        }, null, _parent));
        _push(`<div class="flex justify-end pt-4 border-t border-stone-100">`);
        _push(ssrRenderComponent_1(BaseButton, {
          variant: "primary",
          loading: isSaving.value,
          onClick: saveAbout
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Guardar Historia `);
            } else {
              return [
                vueExports.createTextVNode(" Guardar Historia ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (activeTab.value === "orders") {
        _push(`<div class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6"><h2 class="font-serif text-xl font-bold text-brand-chocolate">Información de Pedidos y Entregas</h2>`);
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: ordersForm.value.title,
          "onUpdate:modelValue": ($event) => ordersForm.value.title = $event,
          label: "Título de la Sección",
          placeholder: "Información de Pedidos y Entregas"
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: ordersForm.value.subtitle,
          "onUpdate:modelValue": ($event) => ordersForm.value.subtitle = $event,
          label: "Subtítulo",
          placeholder: "Todo lo que necesitas saber para encargar tus delicias"
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseTextarea, {
          modelValue: ordersForm.value.anticipation,
          "onUpdate:modelValue": ($event) => ordersForm.value.anticipation = $event,
          label: "Anticipación Requerida",
          placeholder: "Coordinar con al menos 48 horas de anticipación...",
          rows: 3
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseTextarea, {
          modelValue: ordersForm.value.delivery_area,
          "onUpdate:modelValue": ($event) => ordersForm.value.delivery_area = $event,
          label: "Zonas de Entrega y Retiro",
          placeholder: "Entregas a coordinar en Rancagua y comunas aledañas...",
          rows: 3
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseTextarea, {
          modelValue: ordersForm.value.custom_orders,
          "onUpdate:modelValue": ($event) => ordersForm.value.custom_orders = $event,
          label: "Información de Encargos Especiales",
          placeholder: "Realizamos decoraciones temáticas para eventos...",
          rows: 3
        }, null, _parent));
        _push(`<div class="flex justify-end pt-4 border-t border-stone-100">`);
        _push(ssrRenderComponent_1(BaseButton, {
          variant: "primary",
          loading: isSaving.value,
          onClick: saveOrders
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Guardar Pedidos y Entregas `);
            } else {
              return [
                vueExports.createTextVNode(" Guardar Pedidos y Entregas ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (activeTab.value === "contact") {
        _push(`<div class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6"><h2 class="font-serif text-xl font-bold text-brand-chocolate">Información de Contacto</h2>`);
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: contactForm.value.title,
          "onUpdate:modelValue": ($event) => contactForm.value.title = $event,
          label: "Título de Contacto",
          placeholder: "Contáctanos y Endulza tu Día"
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseInput, {
          modelValue: contactForm.value.subtitle,
          "onUpdate:modelValue": ($event) => contactForm.value.subtitle = $event,
          label: "Subtítulo",
          placeholder: "Estamos atentos para resolver tus consultas"
        }, null, _parent));
        _push(ssrRenderComponent_1(BaseTextarea, {
          modelValue: contactForm.value.description,
          "onUpdate:modelValue": ($event) => contactForm.value.description = $event,
          label: "Texto de Bienvenida",
          placeholder: "Escríbenos directamente por WhatsApp...",
          rows: 3
        }, null, _parent));
        _push(`<div class="flex justify-end pt-4 border-t border-stone-100">`);
        _push(ssrRenderComponent_1(BaseButton, {
          variant: "primary",
          loading: isSaving.value,
          onClick: saveContact
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` Guardar Contacto `);
            } else {
              return [
                vueExports.createTextVNode(" Guardar Contacto ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/contenido/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=contenido-V3vYqECB.mjs.map
