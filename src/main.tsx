// @/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "@/App";
import "@/index.css";
import { BreadcrumbProvider } from "@/context/breadCrumbProvider"; // Only import BreadcrumbProvider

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

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* Remove AuthProvider from here - it's already in App.tsx */}
      <BreadcrumbProvider>
        <App />
      </BreadcrumbProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);