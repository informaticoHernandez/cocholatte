import { describe, it, expect } from 'vitest';
import type { SiteSettings, SiteContent } from '~/types';

describe('Identidad Visual y Resolución de Imágenes', () => {
  it('resuelve el logo predeterminado cuando logo_path es nulo o indefinido', () => {
    const settings: Partial<SiteSettings> = {
      logo_path: null,
    };
    const resolvedLogo = settings.logo_path || '/images/logo-cocholatte.svg';
    expect(resolvedLogo).toBe('/images/logo-cocholatte.svg');
  });

  it('resuelve el logo personalizado cuando existe en Supabase Storage', () => {
    const settings: Partial<SiteSettings> = {
      logo_path: 'https://xyz.supabase.co/storage/v1/object/public/site/branding/logo/mi-logo.png',
    };
    const resolvedLogo = settings.logo_path || '/images/logo-cocholatte.svg';
    expect(resolvedLogo).toBe('https://xyz.supabase.co/storage/v1/object/public/site/branding/logo/mi-logo.png');
  });

  it('resuelve el favicon predeterminado y personalizado adecuadamente', () => {
    const defaultSettings: Partial<SiteSettings> = { favicon_path: null };
    expect(defaultSettings.favicon_path || '/favicon.svg').toBe('/favicon.svg');

    const customSettings: Partial<SiteSettings> = {
      favicon_path: 'https://xyz.supabase.co/storage/v1/object/public/site/branding/favicon/mi-favicon.ico',
    };
    expect(customSettings.favicon_path || '/favicon.svg').toBe('https://xyz.supabase.co/storage/v1/object/public/site/branding/favicon/mi-favicon.ico');
  });

  it('resuelve la imagen de contacto: usa la personalizada si existe, o el logo principal si no', () => {
    const siteLogo = '/images/logo-cocholatte.svg';

    // Sin imagen de contacto configurada: hereda el logo
    const contentWithoutImage: Partial<SiteContent> = { image_path: null };
    const resolvedContact1 = contentWithoutImage.image_path || siteLogo;
    expect(resolvedContact1).toBe('/images/logo-cocholatte.svg');

    // Con imagen de contacto específica
    const contentWithImage: Partial<SiteContent> = {
      image_path: 'https://xyz.supabase.co/storage/v1/object/public/site/content/contact/tarjeta.jpg',
    };
    const resolvedContact2 = contentWithImage.image_path || siteLogo;
    expect(resolvedContact2).toBe('https://xyz.supabase.co/storage/v1/object/public/site/content/contact/tarjeta.jpg');
  });

  it('mapea correctamente las clases de ajuste y posición de imagen para Portada y Nosotros', () => {
    const resolveFitClass = (fit?: string) => (fit === 'contain' ? 'object-contain' : 'object-cover');
    const resolvePositionClass = (pos?: string) => {
      switch (pos) {
        case 'top': return 'object-top';
        case 'bottom': return 'object-bottom';
        case 'left': return 'object-left';
        case 'right': return 'object-right';
        default: return 'object-center';
      }
    };

    expect(resolveFitClass(undefined)).toBe('object-cover');
    expect(resolveFitClass('contain')).toBe('object-contain');
    expect(resolveFitClass('cover')).toBe('object-cover');

    expect(resolvePositionClass(undefined)).toBe('object-center');
    expect(resolvePositionClass('top')).toBe('object-top');
    expect(resolvePositionClass('bottom')).toBe('object-bottom');
    expect(resolvePositionClass('left')).toBe('object-left');
    expect(resolvePositionClass('right')).toBe('object-right');
  });
});
