import type { ToastMessage } from '~/types';

export const useToast = () => {
  const toasts = useState<ToastMessage[]>('app_toasts', () => []);

  const addToast = (
    message: string,
    type: ToastMessage['type'] = 'info',
    title?: string,
    duration = 4000
  ) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { id, message, type, title, duration };
    toasts.value.push(newToast);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id: string) => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  };

  return {
    toasts,
    addToast,
    removeToast,
    success: (msg: string, title = '¡Éxito!') => addToast(msg, 'success', title),
    error: (msg: string, title = 'Atención') => addToast(msg, 'error', title, 5000),
    info: (msg: string, title?: string) => addToast(msg, 'info', title),
    warning: (msg: string, title = 'Aviso') => addToast(msg, 'warning', title),
  };
};
