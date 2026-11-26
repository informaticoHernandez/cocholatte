import { a as useState } from './server.mjs';

const useToast = () => {
  const toasts = useState("app_toasts", () => []);
  const addToast = (message, type = "info", title, duration = 4e3) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast = { id, message, type, title, duration };
    toasts.value.push(newToast);
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };
  const removeToast = (id) => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  };
  return {
    toasts,
    addToast,
    removeToast,
    success: (msg, title = "¡Éxito!") => addToast(msg, "success", title),
    error: (msg, title = "Atención") => addToast(msg, "error", title, 5e3),
    info: (msg, title) => addToast(msg, "info", title),
    warning: (msg, title = "Aviso") => addToast(msg, "warning", title)
  };
};

export { useToast as u };
//# sourceMappingURL=useToast-Dtb1udvd.mjs.map
