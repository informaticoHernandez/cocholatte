import { _ as __nuxt_component_0 } from './nuxt-link-BXhdmk_4.mjs';
import { defineComponent, ref, watch, computed, mergeProps, withCtx, createTextVNode, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate } from 'vue/server-renderer';
import { u as useProducts } from './useProducts-Chm3kkWa.mjs';
import { u as useCategories } from './useCategories-DyGTU9d7.mjs';
import { u as useToast } from './useToast-Dtb1udvd.mjs';
import { g as generateSlug } from './slugify-Czo_exma.mjs';
import { B as BaseInput } from './BaseInput-CCp0YuxI.mjs';
import { B as BaseSelect, I as ImageUploader } from './ImageUploader-Dxh-HwdV.mjs';
import { B as BaseTextarea } from './BaseTextarea-0rDpcIX8.mjs';
import { B as BaseSwitch } from './BaseSwitch-DLnB5BLy.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import './server.mjs';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'vue-router';
import '@supabase/ssr';
import './useSupabaseClient-DJk5LJy-.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "nuevo",
  __ssrInlineRender: true,
  setup(__props) {
    useProducts();
    const { categories } = useCategories();
    useToast();
    const form = ref({
      name: "",
      slug: "",
      category_id: "",
      price: 0,
      description: "",
      image_path: "",
      availability: "available",
      is_active: true,
      is_featured: false,
      sort_order: 1
    });
    const selectedFile = ref(null);
    const isSubmitting = ref(false);
    const errors = ref({});
    watch(
      () => form.value.name,
      (newName) => {
        form.value.slug = generateSlug(newName);
      }
    );
    const categoryOptions = computed(() => {
      return categories.value.map((c) => ({
        label: c.name,
        value: c.id
      }));
    });
    const availabilityOptions = [
      { label: "Disponible", value: "available" },
      { label: "Por encargo", value: "made_to_order" },
      { label: "Agotado", value: "sold_out" }
    ];
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "max-w-4xl mx-auto space-y-6 text-left" }, _attrs))}><div class="flex items-center justify-between"><div>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/admin/productos",
        class: "text-xs text-stone-400 hover:text-brand-chocolate mb-1 block"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` ← Volver a productos `);
          } else {
            return [
              createTextVNode(" ← Volver a productos ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate"> Nuevo Producto </h1></div></div><form class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6"><div class="grid grid-cols-1 sm:grid-cols-2 gap-6">`);
      _push(ssrRenderComponent(BaseInput, {
        modelValue: form.value.name,
        "onUpdate:modelValue": ($event) => form.value.name = $event,
        label: "Nombre del Producto",
        placeholder: "Ej: Torta Selva Negra",
        required: "",
        error: errors.value.name
      }, null, _parent));
      _push(ssrRenderComponent(BaseSelect, {
        modelValue: form.value.category_id,
        "onUpdate:modelValue": ($event) => form.value.category_id = $event,
        label: "Categoría",
        options: categoryOptions.value,
        required: "",
        error: errors.value.category_id
      }, null, _parent));
      _push(ssrRenderComponent(BaseInput, {
        modelValue: form.value.price,
        "onUpdate:modelValue": ($event) => form.value.price = $event,
        type: "number",
        label: "Precio en Pesos Chilenos (CLP)",
        placeholder: "24990",
        required: "",
        hint: "Ingresa sólo números enteros sin puntos ni comas.",
        error: errors.value.price
      }, null, _parent));
      _push(ssrRenderComponent(BaseInput, {
        modelValue: form.value.slug,
        "onUpdate:modelValue": ($event) => form.value.slug = $event,
        label: "Slug único para URL",
        placeholder: "torta-selva-negra",
        hint: "Se genera automáticamente a partir del nombre."
      }, null, _parent));
      _push(ssrRenderComponent(BaseSelect, {
        modelValue: form.value.availability,
        "onUpdate:modelValue": ($event) => form.value.availability = $event,
        label: "Disponibilidad",
        options: availabilityOptions
      }, null, _parent));
      _push(ssrRenderComponent(BaseInput, {
        modelValue: form.value.sort_order,
        "onUpdate:modelValue": ($event) => form.value.sort_order = $event,
        type: "number",
        label: "Orden de Visualización",
        placeholder: "1",
        hint: "Número menor aparece primero en el catálogo."
      }, null, _parent));
      _push(`</div>`);
      _push(ssrRenderComponent(BaseTextarea, {
        modelValue: form.value.description,
        "onUpdate:modelValue": ($event) => form.value.description = $event,
        label: "Descripción Detallada",
        placeholder: "Describe los ingredientes, capas, rellenos y características especiales del producto...",
        rows: 4,
        required: "",
        error: errors.value.description
      }, null, _parent));
      _push(`<div>`);
      _push(ssrRenderComponent(ImageUploader, {
        label: "Fotografía Principal",
        onFileSelected: ($event) => selectedFile.value = $event,
        modelValue: form.value.image_path,
        "onUpdate:modelValue": ($event) => form.value.image_path = $event
      }, null, _parent));
      if (errors.value.image) {
        _push(`<p class="mt-1.5 text-xs text-rose-500 font-medium">${ssrInterpolate(errors.value.image)}</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-100">`);
      _push(ssrRenderComponent(BaseSwitch, {
        modelValue: form.value.is_active,
        "onUpdate:modelValue": ($event) => form.value.is_active = $event,
        label: "Visible en el catálogo público",
        description: "Si se desactiva, se guardará como borrador oculto."
      }, null, _parent));
      _push(ssrRenderComponent(BaseSwitch, {
        modelValue: form.value.is_featured,
        "onUpdate:modelValue": ($event) => form.value.is_featured = $event,
        label: "Producto Destacado",
        description: "Aparecerá en la sección de favoritos de la portada."
      }, null, _parent));
      _push(`</div><div class="pt-6 border-t border-stone-100 flex items-center justify-end gap-3">`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/admin/productos" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent(BaseButton, {
              variant: "ghost",
              disabled: isSubmitting.value
            }, {
              default: withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(` Cancelar `);
                } else {
                  return [
                    createTextVNode(" Cancelar ")
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
          } else {
            return [
              createVNode(BaseButton, {
                variant: "ghost",
                disabled: isSubmitting.value
              }, {
                default: withCtx(() => [
                  createTextVNode(" Cancelar ")
                ]),
                _: 1
              }, 8, ["disabled"])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(BaseButton, {
        type: "submit",
        variant: "primary",
        loading: isSubmitting.value
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Guardar Producto `);
          } else {
            return [
              createTextVNode(" Guardar Producto ")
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
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/productos/nuevo.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=nuevo-BZHPfdC5.mjs.map
