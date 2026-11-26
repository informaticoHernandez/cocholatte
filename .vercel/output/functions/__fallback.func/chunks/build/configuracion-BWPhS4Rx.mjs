import { _ as _imports_0 } from './_virtual_public-47AQPY-D.mjs';
import { u as useSiteSettings } from './useSiteSettings-B7hCZIPh.mjs';
import { u as useToast } from './useToast-Dtb1udvd.mjs';
import { B as BaseInput } from './BaseInput-CCp0YuxI.mjs';
import { B as BaseTextarea } from './BaseTextarea-0rDpcIX8.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, f as ssrRenderAttr_1, a as ssrRenderComponent_1 } from '../routes/renderer.mjs';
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
    useSiteSettings();
    useToast();
    const form = vueExports.ref({
      business_name: "",
      whatsapp_number: "",
      instagram_url: "",
      facebook_url: "",
      contact_email: "",
      business_hours: "",
      location: "",
      delivery_information: "",
      seo_title: "",
      seo_description: ""
    });
    const isSaving = vueExports.ref(false);
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "max-w-4xl mx-auto space-y-6 text-left" }, _attrs))}><div><h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate"> Configuración General </h1><p class="text-xs sm:text-sm text-stone-500 mt-1"> Datos de contacto, número de WhatsApp para pedidos y metadatos SEO </p></div><div class="rounded-3xl bg-brand-pink-pastel/60 p-5 border border-brand-pink-pastel flex items-center gap-4"><div class="w-12 h-12 rounded-full bg-brand-pink p-1 flex-shrink-0 overflow-hidden shadow-soft"><img${ssrRenderAttr_1("src", _imports_0)} alt="Logo Cocholatte" class="w-full h-full object-contain"></div><div><p class="text-xs font-bold text-brand-chocolate">Identidad visual oficial protegida</p><p class="text-xs text-stone-600 font-light mt-0.5"> El logo oficial de Cocholatte es un recurso fijo de marca y está protegido contra modificaciones accidentales. </p></div></div><form class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6"><div class="grid grid-cols-1 sm:grid-cols-2 gap-6">`);
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.business_name,
        "onUpdate:modelValue": ($event) => form.value.business_name = $event,
        label: "Nombre Comercial",
        required: ""
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.whatsapp_number,
        "onUpdate:modelValue": ($event) => form.value.whatsapp_number = $event,
        label: "Número de WhatsApp para Pedidos",
        placeholder: "56912345678",
        hint: "Formato internacional chileno: 569XXXXXXXX (sin espacios ni símbolos).",
        required: ""
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.instagram_url,
        "onUpdate:modelValue": ($event) => form.value.instagram_url = $event,
        label: "Enlace a Instagram",
        placeholder: "https://instagram.com/cocholatte"
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.facebook_url,
        "onUpdate:modelValue": ($event) => form.value.facebook_url = $event,
        label: "Enlace a Facebook (opcional)",
        placeholder: "https://facebook.com/cocholatte"
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.contact_email,
        "onUpdate:modelValue": ($event) => form.value.contact_email = $event,
        type: "email",
        label: "Correo de Contacto",
        placeholder: "contacto@cocholatte.cl"
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.business_hours,
        "onUpdate:modelValue": ($event) => form.value.business_hours = $event,
        label: "Horarios de Atención",
        placeholder: "Lunes a Sábado de 10:00 a 19:00 hrs"
      }, null, _parent));
      _push(`</div>`);
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.location,
        "onUpdate:modelValue": ($event) => form.value.location = $event,
        label: "Ubicación General",
        placeholder: "Rancagua, Región de O'Higgins, Chile"
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseTextarea, {
        modelValue: form.value.delivery_information,
        "onUpdate:modelValue": ($event) => form.value.delivery_information = $event,
        label: "Información de Entregas y Envíos",
        placeholder: "Pedidos con 48 hrs de anticipación...",
        rows: 3
      }, null, _parent));
      _push(`<div class="pt-6 border-t border-stone-100 space-y-4"><h3 class="font-serif text-lg font-bold text-brand-chocolate">Posicionamiento en Motores de Búsqueda (SEO)</h3>`);
      _push(ssrRenderComponent_1(BaseInput, {
        modelValue: form.value.seo_title,
        "onUpdate:modelValue": ($event) => form.value.seo_title = $event,
        label: "Título SEO para Google y Redes",
        placeholder: "Cocholatte Repostero — Repostería Artesanal con Amor"
      }, null, _parent));
      _push(ssrRenderComponent_1(BaseTextarea, {
        modelValue: form.value.seo_description,
        "onUpdate:modelValue": ($event) => form.value.seo_description = $event,
        label: "Descripción SEO",
        placeholder: "Catálogo digital de pastelería artesanal en Chile...",
        rows: 3
      }, null, _parent));
      _push(`</div><div class="flex justify-end pt-4 border-t border-stone-100">`);
      _push(ssrRenderComponent_1(BaseButton, {
        type: "submit",
        variant: "primary",
        loading: isSaving.value
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Guardar Configuración `);
          } else {
            return [
              vueExports.createTextVNode(" Guardar Configuración ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></form></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/configuracion/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=configuracion-BWPhS4Rx.mjs.map
