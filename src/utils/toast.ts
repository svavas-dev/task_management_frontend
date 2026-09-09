import { toast as hotToast, ToastOptions, Renderable, ValueOrFunction } from 'react-hot-toast';

/**
 * Utility to sanitize toast messages:
 * - Strips raw emojis that can break font rendering across operating systems
 * - Safely truncates oversized sentences to prevent UI overflow
 */
function cleanMessage(msg: string): string {
  if (!msg) return '';
  const noEmoji = msg
    .replace(
      /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
      ''
    )
    .trim();

  // Truncate excessively long sentences if any
  if (noEmoji.length > 85) {
    return noEmoji.slice(0, 82) + '...';
  }
  return noEmoji;
}

const baseToast = (message: ValueOrFunction<Renderable, any>, options?: ToastOptions) => {
  if (typeof message === 'string') {
    const text = cleanMessage(message);
    if (!text) return;
    return hotToast(text, options);
  }
  return hotToast(message, options);
};

export const toast = Object.assign(baseToast, {
  success: (message: ValueOrFunction<Renderable, any>, options?: ToastOptions) => {
    hotToast.dismiss();
    if (typeof message === 'string') {
      const text = cleanMessage(message);
      if (!text) return;
      return hotToast.success(text, {
        duration: 3000,
        ...options,
      });
    }
    return hotToast.success(message, {
      duration: 3000,
      ...options,
    });
  },
  error: (message: ValueOrFunction<Renderable, any>, options?: ToastOptions) => {
    hotToast.dismiss();
    if (typeof message === 'string') {
      const text = cleanMessage(message);
      if (!text) return;
      return hotToast.error(text, {
        duration: 4000,
        ...options,
      });
    }
    return hotToast.error(message, {
      duration: 4000,
      ...options,
    });
  },
  info: (message: ValueOrFunction<Renderable, any>, options?: ToastOptions) => {
    hotToast.dismiss();
    if (typeof message === 'string') {
      const text = cleanMessage(message);
      if (!text) return;
      return hotToast(text, {
        duration: 3000,
        ...options,
      });
    }
    return hotToast(message, {
      duration: 3000,
      ...options,
    });
  },
  dismiss: (toastId?: string) => hotToast.dismiss(toastId),
  custom: hotToast.custom,
  promise: hotToast.promise,
  loading: hotToast.loading,
  remove: hotToast.remove,
});

export default toast;
