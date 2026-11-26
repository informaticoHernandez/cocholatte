import { u as useCategories } from './useCategories-DyGTU9d7.mjs';
import { u as useToast } from './useToast-Dtb1udvd.mjs';
import { g as generateSlug } from './slugify-Czo_exma.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { a as BaseModal, B as BaseConfirmDialog } from './BaseConfirmDialog-DyDOZmH4.mjs';
import { B as BaseInput } from './BaseInput-CCp0YuxI.mjs';
import { B as BaseTextarea } from './BaseTextarea-0rDpcIX8.mjs';
import { B as BaseSwitch } from './BaseSwitch-DLnB5BLy.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, e as ssrRenderList_1, g as ssrInterpolate_1 } from '../routes/renderer.mjs';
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
    const { categories, createCategory, updateCategory, deleteCategory } = useCategories();
    const toast = useToast();
    const isModalOpen = vueExports.ref(false);
    const editingCategory = vueExports.ref(null);
    const categoryToDelete = vueExports.ref(null);
    const isDeleteDialogOpen = vueExports.ref(false);
    const isDeleting = vueExports.ref(false);
    const isSaving = vueExports.ref(false);
    const form = vueExports.ref({
      name: "",
      slug: "",
      description: "",
      is_active: true,
      sort_order: 1
    });
    const openCreateModal = () => {
      editingCategory.value = null;
      form.value = {
        name: "",
        slug: "",
        description: "",
        is_active: true,
        sort_order: categories.value.length + 1
      };
      isModalOpen.value = true;
    };
    const handleSaveCategory = async () => {
      if (!form.value.name.trim()) {
        toast.error("El nombre de la categoría es obligatorio");
        return;
      }
      isSaving.value = true;
      try {
        const slug = form.value.slug.trim() || generateSlug(form.value.name);
        if (editingCategory.value) {
          const res = await updateCategory(editingCategory.value.id, {
            name: form.value.name.trim(),
            slug,
            description: form.value.description.trim() || null,
            is_active: form.value.is_active,
            sort_order: Number(form.value.sort_order) || 0
          });
          if (res.success) {
            toast.success("Categoría actualizada");
            isModalOpen.value = false;
          } else {
            toast.error(res.error || "Error al actualizar");
          }
        } else {
          const res = await createCategory({
            name: form.value.name.trim(),
            slug,
            description: form.value.description.trim() || null,
            image_path: null,
            is_active: form.value.is_active,
            sort_order: Number(form.value.sort_order) || 0
          });
          if (res.success) {
            toast.success("Categoría creada");
            isModalOpen.value = false;
          } else {
            toast.error(res.error || "Error al crear categoría");
          }
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        isSaving.value = false;
      }
    };
    const handleDeleteCategory = async () => {
      if (!categoryToDelete.value) return;
      isDeleting.value = true;
      try {
        const res = await deleteCategory(categoryToDelete.value.id);
        if (res.success) {
          toast.success("Categoría eliminada con éxito");
          isDeleteDialogOpen.value = false;
        } else {
          toast.error(res.error || "No se pudo eliminar la categoría");
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        isDeleting.value = false;
      }
    };
    const handleToggleActive = async (cat, val) => {
      const res = await updateCategory(cat.id, { is_active: val });
      if (res.success) {
        toast.success(val ? "Categoría activada" : "Categoría desactivada");
      } else {
        toast.error("Error al cambiar estado");
      }
    };
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "space-y-6 text-left" }, _attrs))}><div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div><h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate"> Categorías </h1><p class="text-xs sm:text-sm text-stone-500 mt-1"> Crea y organiza las categorías de tu catálogo de repostería </p></div>`);
      _push(ssrRenderComponent_1(BaseButton, {
        variant: "primary",
        size: "md",
        onClick: openCreateModal
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"${_scopeId}></path></svg> Nueva Categoría `);
          } else {
            return [
              (vueExports.openBlock(), vueExports.createBlock("svg", {
                class: "h-4 w-4 mr-1.5",
                fill: "none",
                viewBox: "0 0 24 24",
                stroke: "currentColor"
              }, [
                vueExports.createVNode("path", {
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "stroke-width": "2",
                  d: "M12 4v16m8-8H4"
                })
              ])),
              vueExports.createTextVNode(" Nueva Categoría ")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden"><div class="divide-y divide-stone-100"><!--[-->`);
      ssrRenderList_1(vueExports.unref(categories), (cat) => {
        _push(`<div class="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-stone-50/60 transition-colors"><div class="space-y-1"><div class="flex items-center gap-3"><h3 class="font-serif text-lg font-bold text-brand-chocolate">${ssrInterpolate_1(cat.name)}</h3><span class="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-500 font-mono"> /${ssrInterpolate_1(cat.slug)}</span></div>`);
        if (cat.description) {
          _push(`<p class="text-xs text-stone-500">${ssrInterpolate_1(cat.description)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="flex items-center gap-4 justify-between sm:justify-end"><div class="flex items-center gap-2">`);
        _push(ssrRenderComponent_1(BaseSwitch, {
          "model-value": cat.is_active,
          "onUpdate:modelValue": ($event) => handleToggleActive(cat, $event)
        }, null, _parent));
        _push(`<span class="text-xs text-stone-500">${ssrInterpolate_1(cat.is_active ? "Activa" : "Inactiva")}</span></div><div class="flex items-center gap-2"><button class="rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors"> Editar </button><button class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"> Eliminar </button></div></div></div>`);
      });
      _push(`<!--]--></div></div>`);
      _push(ssrRenderComponent_1(BaseModal, {
        modelValue: isModalOpen.value,
        "onUpdate:modelValue": ($event) => isModalOpen.value = $event,
        title: editingCategory.value ? "Editar Categoría" : "Nueva Categoría"
      }, {
        footer: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(ssrRenderComponent_1(BaseButton, {
              variant: "ghost",
              onClick: ($event) => isModalOpen.value = false,
              disabled: isSaving.value
            }, {
              default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(` Cancelar `);
                } else {
                  return [
                    vueExports.createTextVNode(" Cancelar ")
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
            _push2(ssrRenderComponent_1(BaseButton, {
              variant: "primary",
              loading: isSaving.value,
              onClick: handleSaveCategory
            }, {
              default: vueExports.withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(` Guardar Categoría `);
                } else {
                  return [
                    vueExports.createTextVNode(" Guardar Categoría ")
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
          } else {
            return [
              vueExports.createVNode(BaseButton, {
                variant: "ghost",
                onClick: ($event) => isModalOpen.value = false,
                disabled: isSaving.value
              }, {
                default: vueExports.withCtx(() => [
                  vueExports.createTextVNode(" Cancelar ")
                ]),
                _: 1
              }, 8, ["onClick", "disabled"]),
              vueExports.createVNode(BaseButton, {
                variant: "primary",
                loading: isSaving.value,
                onClick: handleSaveCategory
              }, {
                default: vueExports.withCtx(() => [
                  vueExports.createTextVNode(" Guardar Categoría ")
                ]),
                _: 1
              }, 8, ["loading"])
            ];
          }
        }),
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<form class="space-y-4 text-left"${_scopeId}>`);
            _push2(ssrRenderComponent_1(BaseInput, {
              modelValue: form.value.name,
              "onUpdate:modelValue": ($event) => form.value.name = $event,
              label: "Nombre de la Categoría",
              placeholder: "Ej: Tortas Especiales",
              required: ""
            }, null, _parent2, _scopeId));
            _push2(ssrRenderComponent_1(BaseInput, {
              modelValue: form.value.slug,
              "onUpdate:modelValue": ($event) => form.value.slug = $event,
              label: "Slug único",
              placeholder: "tortas-especiales",
              hint: "Se generará automáticamente si se deja vacío."
            }, null, _parent2, _scopeId));
            _push2(ssrRenderComponent_1(BaseTextarea, {
              modelValue: form.value.description,
              "onUpdate:modelValue": ($event) => form.value.description = $event,
              label: "Descripción (opcional)",
              placeholder: "Breve reseña de esta categoría de productos...",
              rows: 3
            }, null, _parent2, _scopeId));
            _push2(ssrRenderComponent_1(BaseInput, {
              modelValue: form.value.sort_order,
              "onUpdate:modelValue": ($event) => form.value.sort_order = $event,
              type: "number",
              label: "Orden de visualización",
              placeholder: "1"
            }, null, _parent2, _scopeId));
            _push2(`<div class="pt-2"${_scopeId}>`);
            _push2(ssrRenderComponent_1(BaseSwitch, {
              modelValue: form.value.is_active,
              "onUpdate:modelValue": ($event) => form.value.is_active = $event,
              label: "Categoría Activa",
              description: "Las categorías inactivas no se mostrarán en la portada."
            }, null, _parent2, _scopeId));
            _push2(`</div></form>`);
          } else {
            return [
              vueExports.createVNode("form", {
                onSubmit: vueExports.withModifiers(handleSaveCategory, ["prevent"]),
                class: "space-y-4 text-left"
              }, [
                vueExports.createVNode(BaseInput, {
                  modelValue: form.value.name,
                  "onUpdate:modelValue": ($event) => form.value.name = $event,
                  label: "Nombre de la Categoría",
                  placeholder: "Ej: Tortas Especiales",
                  required: ""
                }, null, 8, ["modelValue", "onUpdate:modelValue"]),
                vueExports.createVNode(BaseInput, {
                  modelValue: form.value.slug,
                  "onUpdate:modelValue": ($event) => form.value.slug = $event,
                  label: "Slug único",
                  placeholder: "tortas-especiales",
                  hint: "Se generará automáticamente si se deja vacío."
                }, null, 8, ["modelValue", "onUpdate:modelValue"]),
                vueExports.createVNode(BaseTextarea, {
                  modelValue: form.value.description,
                  "onUpdate:modelValue": ($event) => form.value.description = $event,
                  label: "Descripción (opcional)",
                  placeholder: "Breve reseña de esta categoría de productos...",
                  rows: 3
                }, null, 8, ["modelValue", "onUpdate:modelValue"]),
                vueExports.createVNode(BaseInput, {
                  modelValue: form.value.sort_order,
                  "onUpdate:modelValue": ($event) => form.value.sort_order = $event,
                  type: "number",
                  label: "Orden de visualización",
                  placeholder: "1"
                }, null, 8, ["modelValue", "onUpdate:modelValue"]),
                vueExports.createVNode("div", { class: "pt-2" }, [
                  vueExports.createVNode(BaseSwitch, {
                    modelValue: form.value.is_active,
                    "onUpdate:modelValue": ($event) => form.value.is_active = $event,
                    label: "Categoría Activa",
                    description: "Las categorías inactivas no se mostrarán en la portada."
                  }, null, 8, ["modelValue", "onUpdate:modelValue"])
                ])
              ], 32)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent_1(BaseConfirmDialog, {
        modelValue: isDeleteDialogOpen.value,
        "onUpdate:modelValue": ($event) => isDeleteDialogOpen.value = $event,
        title: "¿Eliminar categoría?",
        message: `¿Estás seguro de que deseas eliminar la categoría '${categoryToDelete.value?.name}'? Solo podrás eliminarla si no tiene productos asociados.`,
        "confirm-text": "Eliminar Categoría",
        variant: "danger",
        loading: isDeleting.value,
        onConfirm: handleDeleteCategory
      }, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/categorias/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=categorias-x7TROsYg.mjs.map
