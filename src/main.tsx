// @/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "@/App";
import "@/index.css";

// Suppress non-error console logs in production so only actionable errors and warnings appear in DevTools
if (import.meta.env.PROD || (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production')) {
  console.log = () => {};
  console.info = () => {};
  console.debug = () => {};
  console.trace = () => {};
}

// Global date formatting override to dd-mm-yyyy for display
const originalToLocaleDateString = Date.prototype.toLocaleDateString;
Date.prototype.toLocaleDateString = function (locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
  try {
    const day = String(this.getDate()).padStart(2, '0');
    const month = String(this.getMonth() + 1).padStart(2, '0');
    const year = this.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (e) {
    return originalToLocaleDateString.call(this, locales, options);
  }
};

const descriptor = Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype, "format");
if (descriptor && descriptor.get) {
  const originalGet = descriptor.get;
  Object.defineProperty(Intl.DateTimeFormat.prototype, "format", {
    configurable: true,
    enumerable: false,
    get() {
      const originalFormatFn = originalGet.call(this);
      return function (date?: Date | number) {
        try {
          const d = date instanceof Date ? date : new Date(date || Date.now());
          if (isNaN(d.getTime())) {
            return originalFormatFn(date);
          }
          const day = String(d.getDate()).padStart(2, '0');
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const year = d.getFullYear();
          return `${day}-${month}-${year}`;
        } catch (e) {
          return originalFormatFn(date);
        }
      };
    },
  });
}

// Create a QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Automatically reload the page if a new deployment caused dynamic chunks to change
window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* Remove AuthProvider from here - it's already in App.tsx */}
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);