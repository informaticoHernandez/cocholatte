import { u as useCategories } from './useCategories-DyGTU9d7.mjs';
import { u as useProducts } from './useProducts-Chm3kkWa.mjs';
import { u as useSiteContent } from './useSiteContent-DPTaKjOJ.mjs';
import { B as BaseButton } from './BaseButton-CZVGnh4c.mjs';
import { P as ProductCard, a as ProductDetailModal } from './ProductDetailModal-WHTlgqJT.mjs';
import { _ as _imports_0 } from './_virtual_public-47AQPY-D.mjs';
import { u as useSiteSettings } from './useSiteSettings-B7hCZIPh.mjs';
import { W as WhatsAppButton } from './WhatsAppButton-oIlpEpkY.mjs';
import { v as vueExports, d as ssrRenderAttrs_1, a as ssrRenderComponent_1, e as ssrRenderList_1, f as ssrRenderAttr_1, g as ssrInterpolate_1, h as ssrRenderClass_1, i as ssrRenderStyle_1 } from '../routes/renderer.mjs';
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
import './currency-D6Y8HxeD.mjs';
import './BaseBadge-DXRWPWeX.mjs';
import './whatsapp-zUWhdUUQ.mjs';
import './BaseTextarea-0rDpcIX8.mjs';
import '../_/shared.cjs.prod.mjs';
import 'node:stream';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';

const _sfc_main$7 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "HeroSection",
  __ssrInlineRender: true,
  setup(__props) {
    const { contents } = useSiteContent();
    const heroContent = vueExports.computed(() => contents.value.hero);
    const scrollToProducts = () => {
      const el = (void 0).getElementById("productos");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    };
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<section${ssrRenderAttrs_1(vueExports.mergeProps({ class: "relative overflow-hidden pt-8 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-32 bg-gradient-to-b from-brand-vanilla via-brand-pink-pastel/20 to-brand-vanilla" }, _attrs))}><div class="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-pink-pastel/40 blur-3xl"></div><div class="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-brand-pink-light/30 blur-3xl"></div><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative"><div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"><div class="lg:col-span-7 text-left space-y-6 sm:space-y-8"><div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-pink-pastel border border-brand-pink/20 shadow-soft"><span class="w-2 h-2 rounded-full bg-brand-pink animate-pulse"></span><span class="text-xs font-semibold tracking-wider text-brand-pink-dark uppercase">${ssrInterpolate_1(vueExports.unref(heroContent)?.additional_data?.badge || "Repostería Artesanal")}</span></div><h1 class="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-brand-chocolate tracking-tight leading-[1.15]">${ssrInterpolate_1(vueExports.unref(heroContent)?.title || "Momentos dulces, hechos con amor.")}</h1><p class="text-base sm:text-lg text-brand-chocolate-light leading-relaxed max-w-2xl font-light">${ssrInterpolate_1(vueExports.unref(heroContent)?.subtitle || "Descubre nuestras delicias artesanales, preparadas especialmente para ti y tus momentos más especiales.")}</p><div class="flex flex-wrap items-center gap-4 pt-2">`);
      _push(ssrRenderComponent_1(BaseButton, {
        size: "lg",
        onClick: scrollToProducts
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate_1(vueExports.unref(heroContent)?.button_text || "Descubre nuestras delicias")} <svg class="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"${_scopeId}><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"${_scopeId}></path></svg>`);
          } else {
            return [
              vueExports.createTextVNode(vueExports.toDisplayString(vueExports.unref(heroContent)?.button_text || "Descubre nuestras delicias") + " ", 1),
              (vueExports.openBlock(), vueExports.createBlock("svg", {
                class: "h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform",
                fill: "none",
                viewBox: "0 0 24 24",
                stroke: "currentColor"
              }, [
                vueExports.createVNode("path", {
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "stroke-width": "2",
                  d: "M14 5l7 7m0 0l-7 7m7-7H3"
                })
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<a href="#nosotros" class="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-brand-chocolate hover:text-brand-pink-dark transition-colors"> Conoce nuestra historia </a></div><div class="pt-6 border-t border-brand-pink-pastel/60 grid grid-cols-3 gap-4 text-left"><div><p class="font-serif text-xl sm:text-2xl font-bold text-brand-chocolate">100%</p><p class="text-xs text-stone-500 font-medium">Hecho a mano</p></div><div><p class="font-serif text-xl sm:text-2xl font-bold text-brand-chocolate">48 hrs</p><p class="text-xs text-stone-500 font-medium">Frescura garantizada</p></div><div><p class="font-serif text-xl sm:text-2xl font-bold text-brand-chocolate">Directo</p><p class="text-xs text-stone-500 font-medium">Por WhatsApp</p></div></div></div><div class="lg:col-span-5 relative flex justify-center items-center"><div class="relative w-full max-w-md aspect-square"><div class="absolute inset-0 organic-border bg-gradient-to-tr from-brand-pink-light/60 to-brand-pink-pastel transform rotate-3 scale-105 shadow-soft"></div><div class="relative w-full h-full organic-border overflow-hidden bg-white shadow-modal border-4 border-white"><img${ssrRenderAttr_1("src", vueExports.unref(heroContent)?.image_path || "/images/hero-pastry.svg")} alt="Repostería fina artesanal Cocholatte" class="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"></div><div class="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-modal border border-brand-pink-pastel/80 flex items-center gap-3 animate-float"><div class="w-10 h-10 rounded-full bg-brand-pink flex items-center justify-center text-white shadow-soft"> 🍰 </div><div class="text-left"><p class="text-xs font-bold text-brand-chocolate">Pastelería Boutique</p><p class="text-[11px] text-brand-pink-dark font-medium">Recetas originales</p></div></div><div class="absolute -top-3 -right-3 sm:-top-5 sm:-right-5 bg-brand-chocolate text-brand-vanilla rounded-full py-1.5 px-3.5 shadow-lg text-xs font-serif italic animate-float-slow"> ✨ Amor en cada detalle </div></div></div></div></div></section>`);
    };
  }
});
const _sfc_setup$7 = _sfc_main$7.setup;
_sfc_main$7.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/HeroSection.vue");
  return _sfc_setup$7 ? _sfc_setup$7(props, ctx) : void 0;
};
const HeroSection = Object.assign(_sfc_main$7, { __name: "PublicHeroSection" });
const _sfc_main$6 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "CategoryFilter",
  __ssrInlineRender: true,
  props: {
    categories: {},
    selectedCategoryId: {}
  },
  emits: ["select"],
  setup(__props, { emit: __emit }) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "w-full overflow-x-auto pb-2 scrollbar-none" }, _attrs))}><div class="flex items-center gap-2 sm:gap-3 min-w-max px-1"><button type="button" class="${ssrRenderClass_1([[
        __props.selectedCategoryId === null ? "bg-brand-pink text-white shadow-soft scale-105" : "bg-white text-brand-chocolate border border-stone-200 hover:border-brand-pink-light hover:bg-brand-pink-pastel/40"
      ], "rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-200 select-none shadow-sm"])}"> 🍰 Todos los productos </button><!--[-->`);
      ssrRenderList_1(__props.categories, (cat) => {
        _push(`<button type="button" class="${ssrRenderClass_1([[
          __props.selectedCategoryId === cat.id ? "bg-brand-pink text-white shadow-soft scale-105" : "bg-white text-brand-chocolate border border-stone-200 hover:border-brand-pink-light hover:bg-brand-pink-pastel/40"
        ], "rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-200 select-none shadow-sm flex items-center gap-1.5"])}"><span>${ssrInterpolate_1(cat.name)}</span></button>`);
      });
      _push(`<!--]--></div></div>`);
    };
  }
});
const _sfc_setup$6 = _sfc_main$6.setup;
_sfc_main$6.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/CategoryFilter.vue");
  return _sfc_setup$6 ? _sfc_setup$6(props, ctx) : void 0;
};
const CategoryFilter = Object.assign(_sfc_main$6, { __name: "PublicCategoryFilter" });
const _sfc_main$5 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "AboutSection",
  __ssrInlineRender: true,
  setup(__props) {
    const { contents } = useSiteContent();
    const aboutContent = vueExports.computed(() => contents.value.about);
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<section${ssrRenderAttrs_1(vueExports.mergeProps({
        id: "nosotros",
        class: "py-20 sm:py-28 bg-white border-y border-brand-pink-pastel/40 relative overflow-hidden"
      }, _attrs))}><div class="pointer-events-none absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-brand-pink-pastel/30 blur-2xl"></div><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative"><div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"><div class="lg:col-span-5 order-2 lg:order-1 flex justify-center"><div class="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-modal border-4 border-white bg-brand-vanilla"><img${ssrRenderAttr_1("src", aboutContent.value?.image_path || "/images/about-pastry.svg")} alt="Sobre nosotros — Cocholatte Repostero" class="w-full h-full object-cover"><div class="absolute inset-0 bg-gradient-to-t from-brand-chocolate/40 via-transparent to-transparent"></div><div class="absolute bottom-6 left-6 right-6 text-white text-left"><p class="font-serif text-lg font-bold">Pastelería con Historia</p><p class="text-xs text-white/90 font-light mt-1">Horneado artesanal con los mejores ingredientes.</p></div></div></div><div class="lg:col-span-7 order-1 lg:order-2 text-left space-y-6"><div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-pink-pastel text-brand-pink-dark text-xs font-semibold uppercase tracking-wider"> Nuestra Esencia </div><h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-chocolate tracking-tight">${ssrInterpolate_1(aboutContent.value?.title || "Nuestra Pasión Pastelera")}</h2><h3 class="text-base sm:text-lg font-medium text-brand-pink-dark">${ssrInterpolate_1(aboutContent.value?.subtitle || "El arte de endulzar cada celebración con dedicación y calidez")}</h3><div class="prose text-stone-600 leading-relaxed font-light space-y-4"><p>${ssrInterpolate_1(aboutContent.value?.description || "En Cocholatte Repostero creemos que cada momento especial merece un postre memorable. Nacimos como un emprendimiento enfocado en rescatar el sabor auténtico de la pastelería hecha en casa, combinándolo con técnicas modernas de decoración y los más finos ingredientes.")}</p></div><div class="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-stone-100"><div><span class="block font-serif text-3xl font-bold text-brand-chocolate">100%</span><span class="text-xs text-stone-500 font-medium">Artesanal &amp; Natural</span></div><div><span class="block font-serif text-3xl font-bold text-brand-chocolate">+25</span><span class="text-xs text-stone-500 font-medium">Recetas originales</span></div><div class="col-span-2 sm:col-span-1"><span class="block font-serif text-3xl font-bold text-brand-chocolate">Chile</span><span class="text-xs text-stone-500 font-medium">Sabor que enamora</span></div></div></div></div></div></section>`);
    };
  }
});
const _sfc_setup$5 = _sfc_main$5.setup;
_sfc_main$5.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/AboutSection.vue");
  return _sfc_setup$5 ? _sfc_setup$5(props, ctx) : void 0;
};
const AboutSection = Object.assign(_sfc_main$5, { __name: "PublicAboutSection" });
const _sfc_main$4 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "OrdersInfoSection",
  __ssrInlineRender: true,
  setup(__props) {
    const { contents } = useSiteContent();
    const ordersContent = vueExports.computed(() => contents.value.orders_info);
    const extraData = vueExports.computed(() => ordersContent.value?.additional_data || {});
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<section${ssrRenderAttrs_1(vueExports.mergeProps({ class: "py-16 sm:py-24 bg-brand-vanilla text-brand-chocolate" }, _attrs))}><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="max-w-3xl mx-auto text-center space-y-4 mb-16"><span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full"> Información Clave </span><h2 class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate">${ssrInterpolate_1(ordersContent.value?.title || "Información de Pedidos y Entregas")}</h2><p class="text-sm sm:text-base text-stone-600 font-light leading-relaxed">${ssrInterpolate_1(ordersContent.value?.subtitle || "Todo lo que necesitas saber para encargar tus delicias")}</p></div><div class="grid grid-cols-1 md:grid-cols-3 gap-8"><div class="rounded-3xl bg-white p-8 border border-brand-pink-pastel shadow-soft text-left space-y-4 transition-transform hover:-translate-y-1"><div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel flex items-center justify-center text-brand-pink text-xl font-bold"> ⏰ </div><h3 class="font-serif text-xl font-bold text-brand-chocolate">Anticipación Requerida</h3><p class="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">${ssrInterpolate_1(extraData.value.anticipation || "Coordinar con al menos 48 horas de anticipación para tortas clásicas y 5 días para pedidos temáticos.")}</p></div><div class="rounded-3xl bg-white p-8 border border-brand-pink-pastel shadow-soft text-left space-y-4 transition-transform hover:-translate-y-1"><div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel flex items-center justify-center text-brand-pink text-xl font-bold"> 🛵 </div><h3 class="font-serif text-xl font-bold text-brand-chocolate">Zonas de Entrega</h3><p class="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">${ssrInterpolate_1(extraData.value.delivery_area || "Entregas a coordinar en Rancagua y comunas aledañas o retiro en punto céntrico acordado.")}</p></div><div class="rounded-3xl bg-white p-8 border border-brand-pink-pastel shadow-soft text-left space-y-4 transition-transform hover:-translate-y-1"><div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel flex items-center justify-center text-brand-pink text-xl font-bold"> 🎁 </div><h3 class="font-serif text-xl font-bold text-brand-chocolate">Pedidos Especiales</h3><p class="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">${ssrInterpolate_1(extraData.value.custom_orders || "Diseñamos decoraciones temáticas para cumpleaños, aniversarios y momentos únicos.")}</p></div></div></div></section>`);
    };
  }
});
const _sfc_setup$4 = _sfc_main$4.setup;
_sfc_main$4.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/OrdersInfoSection.vue");
  return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
const OrdersInfoSection = Object.assign(_sfc_main$4, { __name: "PublicOrdersInfoSection" });
const _sfc_main$3 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "ContactSection",
  __ssrInlineRender: true,
  setup(__props) {
    const { settings } = useSiteSettings();
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<section${ssrRenderAttrs_1(vueExports.mergeProps({
        id: "contacto",
        class: "py-20 sm:py-28 bg-white border-t border-brand-pink-pastel/40"
      }, _attrs))}><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"><div class="lg:col-span-6 text-left space-y-6"><span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full"> Estamos Atentos </span><h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-chocolate"> Contáctanos y Endulza tu Día </h2><p class="text-base text-stone-600 font-light leading-relaxed"> Escríbenos directamente para consultar disponibilidad, agendar entregas o solicitar pedidos por encargo. </p><div class="space-y-4 pt-2">`);
      if (vueExports.unref(settings).business_hours) {
        _push(`<div class="flex items-start gap-3"><span class="text-lg">🕒</span><div><p class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">Horario de Atención</p><p class="text-sm text-stone-600">${ssrInterpolate_1(vueExports.unref(settings).business_hours)}</p></div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (vueExports.unref(settings).location) {
        _push(`<div class="flex items-start gap-3"><span class="text-lg">📍</span><div><p class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">Ubicación</p><p class="text-sm text-stone-600">${ssrInterpolate_1(vueExports.unref(settings).location)}</p></div></div>`);
      } else {
        _push(`<!---->`);
      }
      if (vueExports.unref(settings).contact_email) {
        _push(`<div class="flex items-start gap-3"><span class="text-lg">✉️</span><div><p class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">Correo Electrónico</p><a${ssrRenderAttr_1("href", `mailto:${vueExports.unref(settings).contact_email}`)} class="text-sm text-brand-pink hover:underline">${ssrInterpolate_1(vueExports.unref(settings).contact_email)}</a></div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><div class="pt-4 flex flex-wrap gap-4">`);
      _push(ssrRenderComponent_1(WhatsAppButton, {
        phone: vueExports.unref(settings).whatsapp_number
      }, {
        default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` Escribir por WhatsApp `);
          } else {
            return [
              vueExports.createTextVNode(" Escribir por WhatsApp ")
            ];
          }
        }),
        _: 1
      }, _parent));
      if (vueExports.unref(settings).instagram_url) {
        _push(`<a${ssrRenderAttr_1("href", vueExports.unref(settings).instagram_url)} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 rounded-full border-2 border-stone-200 px-5 py-2.5 text-sm font-medium text-brand-chocolate hover:border-brand-pink hover:text-brand-pink transition-colors"><svg class="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg><span>Síguenos en Instagram</span></a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="lg:col-span-6 flex justify-center"><div class="relative w-full max-w-sm rounded-3xl bg-brand-pink-pastel/40 p-8 border border-brand-pink-pastel text-center shadow-soft"><div class="mx-auto w-24 h-24 rounded-full bg-brand-pink p-2 shadow-soft mb-6"><img${ssrRenderAttr_1("src", _imports_0)} alt="Cocholatte Repostero" class="w-full h-full object-contain"></div><h3 class="font-serif text-xl font-bold text-brand-chocolate">Cocholatte Repostero</h3><p class="text-xs text-brand-pink-dark font-medium mt-1">Horneado artesanal con amor</p><p class="text-xs text-stone-500 mt-4 leading-relaxed font-light"> Cada pedido se prepara con dedicación exclusiva. Agradecemos coordinar con anticipación para ofrecerte la mejor experiencia dulce. </p></div></div></div></div></section>`);
    };
  }
});
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/public/ContactSection.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
const ContactSection = Object.assign(_sfc_main$3, { __name: "PublicContactSection" });
const _sfc_main$2 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseSkeleton",
  __ssrInlineRender: true,
  props: {
    variant: { default: "line" },
    count: { default: 1 }
  },
  setup(__props) {
    return (_ctx, _push, _parent, _attrs) => {
      if (__props.variant === "card") {
        _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full" }, _attrs))}><!--[-->`);
        ssrRenderList_1(__props.count, (i) => {
          _push(`<div class="animate-pulse bg-white/70 rounded-3xl p-4 border border-brand-pink-pastel/40 shadow-soft"><div class="w-full aspect-square bg-stone-200/80 rounded-2xl mb-4"></div><div class="h-4 bg-stone-200/80 rounded-full w-2/3 mb-2"></div><div class="h-3 bg-stone-200/60 rounded-full w-full mb-2"></div><div class="h-3 bg-stone-200/60 rounded-full w-4/5 mb-4"></div><div class="flex items-center justify-between pt-2"><div class="h-5 bg-stone-200/80 rounded-full w-1/3"></div><div class="h-9 bg-brand-pink-pastel/60 rounded-full w-24"></div></div></div>`);
        });
        _push(`<!--]--></div>`);
      } else if (__props.variant === "circle") {
        _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "animate-pulse rounded-full bg-stone-200/80 w-12 h-12" }, _attrs))}></div>`);
      } else if (__props.variant === "image") {
        _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "animate-pulse bg-stone-200/80 rounded-2xl aspect-square w-full" }, _attrs))}></div>`);
      } else {
        _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "space-y-2.5 w-full" }, _attrs))}><!--[-->`);
        ssrRenderList_1(__props.count, (i) => {
          _push(`<div class="animate-pulse bg-stone-200/80 rounded-full h-4" style="${ssrRenderStyle_1({ width: `${85 - i % 3 * 15}%` })}"></div>`);
        });
        _push(`<!--]--></div>`);
      }
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseSkeleton.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const BaseSkeleton = Object.assign(_sfc_main$2, { __name: "BaseSkeleton" });
const _sfc_main$1 = /* @__PURE__ */ vueExports.defineComponent({
  __name: "BaseEmptyState",
  __ssrInlineRender: true,
  props: {
    title: { default: "No se encontraron resultados" },
    description: { default: "Intenta ajustando los filtros o realizando otra búsqueda." },
    actionText: { default: "" }
  },
  emits: ["action"],
  setup(__props) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(vueExports.mergeProps({ class: "flex flex-col items-center justify-center p-8 sm:p-12 text-center max-w-md mx-auto" }, _attrs))}><div class="w-20 h-20 rounded-full bg-brand-pink-pastel flex items-center justify-center text-brand-pink mb-4 shadow-soft"><svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"></path></svg></div><h4 class="font-serif text-lg font-bold text-brand-chocolate mb-2">${ssrInterpolate_1(__props.title)}</h4><p class="text-xs sm:text-sm text-stone-500 mb-6 leading-relaxed">${ssrInterpolate_1(__props.description)}</p>`);
      if (__props.actionText) {
        _push(ssrRenderComponent_1(BaseButton, {
          variant: "outline",
          size: "sm",
          onClick: ($event) => _ctx.$emit("action")
        }, {
          default: vueExports.withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate_1(__props.actionText)}`);
            } else {
              return [
                vueExports.createTextVNode(vueExports.toDisplayString(__props.actionText), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/base/BaseEmptyState.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const BaseEmptyState = Object.assign(_sfc_main$1, { __name: "BaseEmptyState" });
const _sfc_main = /* @__PURE__ */ vueExports.defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  setup(__props) {
    const { categories } = useCategories();
    const { products, isLoading } = useProducts();
    useSiteContent();
    const selectedCategoryId = vueExports.ref(null);
    const searchQuery = vueExports.ref("");
    const selectedProduct = vueExports.ref(null);
    const isDetailOpen = vueExports.ref(false);
    const activeCategoriesWithProducts = vueExports.computed(() => {
      return categories.value.filter((cat) => {
        return products.value.some((p) => p.category_id === cat.id && p.is_active);
      });
    });
    const featuredProducts = vueExports.computed(() => {
      return products.value.filter((p) => p.is_featured && p.is_active);
    });
    const filteredProducts = vueExports.computed(() => {
      return products.value.filter((product) => {
        if (!product.is_active) return false;
        if (selectedCategoryId.value && product.category_id !== selectedCategoryId.value) {
          return false;
        }
        if (searchQuery.value.trim().length > 0) {
          const q = searchQuery.value.toLowerCase().trim();
          const matchName = product.name.toLowerCase().includes(q);
          const matchDesc = product.description.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      });
    });
    const openProductDetail = (product) => {
      selectedProduct.value = product;
      isDetailOpen.value = true;
    };
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs_1(_attrs)}>`);
      _push(ssrRenderComponent_1(HeroSection, null, null, _parent));
      if (featuredProducts.value.length > 0) {
        _push(`<section class="py-16 bg-white border-b border-brand-pink-pastel/40"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="text-center max-w-2xl mx-auto mb-12 space-y-3"><span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full"> Selección Especial </span><h2 class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate"> Nuestros Favoritos </h2><p class="text-sm sm:text-base text-stone-600 font-light"> Las creaciones artesanales más queridas por nuestros clientes. </p></div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8"><!--[-->`);
        ssrRenderList_1(featuredProducts.value.slice(0, 4), (product) => {
          _push(ssrRenderComponent_1(ProductCard, {
            key: product.id,
            product,
            onOpenDetail: openProductDetail
          }, null, _parent));
        });
        _push(`<!--]--></div></div></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<section id="productos" class="py-16 sm:py-24 bg-brand-vanilla"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="text-center max-w-3xl mx-auto mb-10 space-y-3"><span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full"> Carta Completa </span><h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-chocolate"> Catálogo de Delicias </h2><p class="text-sm sm:text-base text-stone-600 font-light leading-relaxed"> Explora nuestra variedad de tortas, brownies, cupcakes y postres elaborados a mano. </p></div><div class="space-y-6 mb-12"><div class="max-w-md mx-auto relative"><input${ssrRenderAttr_1("value", searchQuery.value)} type="text" placeholder="Buscar por nombre (ej. chocolate, frutillas, brownie)..." class="w-full rounded-full border border-stone-200 bg-white px-5 py-3 pr-10 text-sm text-brand-chocolate placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent shadow-sm"><div class="absolute inset-y-0 right-0 flex items-center pr-4 text-stone-400 pointer-events-none"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></div></div><div class="flex justify-center">`);
      _push(ssrRenderComponent_1(CategoryFilter, {
        categories: activeCategoriesWithProducts.value,
        "selected-category-id": selectedCategoryId.value,
        onSelect: ($event) => selectedCategoryId.value = $event
      }, null, _parent));
      _push(`</div></div>`);
      if (vueExports.unref(isLoading)) {
        _push(`<div>`);
        _push(ssrRenderComponent_1(BaseSkeleton, {
          variant: "card",
          count: 8
        }, null, _parent));
        _push(`</div>`);
      } else if (filteredProducts.value.length === 0) {
        _push(`<div>`);
        _push(ssrRenderComponent_1(BaseEmptyState, {
          title: "No encontramos productos con ese criterio",
          description: "Intenta buscar con otra palabra clave o selecciona la categoría 'Todos'.",
          "action-text": "Ver todos los productos",
          onAction: ($event) => {
            selectedCategoryId.value = null;
            searchQuery.value = "";
          }
        }, null, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8"><!--[-->`);
        ssrRenderList_1(filteredProducts.value, (product) => {
          _push(ssrRenderComponent_1(ProductCard, {
            key: product.id,
            product,
            onOpenDetail: openProductDetail
          }, null, _parent));
        });
        _push(`<!--]--></div>`);
      }
      _push(`</div></section>`);
      _push(ssrRenderComponent_1(ProductDetailModal, {
        modelValue: isDetailOpen.value,
        "onUpdate:modelValue": ($event) => isDetailOpen.value = $event,
        product: selectedProduct.value
      }, null, _parent));
      _push(ssrRenderComponent_1(AboutSection, null, null, _parent));
      _push(ssrRenderComponent_1(OrdersInfoSection, null, null, _parent));
      _push(ssrRenderComponent_1(ContactSection, null, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = vueExports.useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=pages-BvmYxHZb.mjs.map
