// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
            manifest: {
                name: 'STHITIH',
                short_name: 'STHITIH',
                description: 'Project Management System',
                theme_color: '#3b82f6',
                icons: [
                    {
                        src: '/icon-192x192.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any maskable'
                    },
                    {
                        src: '/icon-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable'
                    }
                ]
            },
            workbox: {
                // Increase maximum file size to 5MB (default is 2MB)
                maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
                globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
                // Exclude large index chunks from precaching
                globIgnores: ['**/index-*.js', '**/vendor-*.js'],
                runtimeCaching: [
                    {
                        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'google-fonts-cache',
                            expiration: {
                                maxEntries: 10,
                                maxAgeSeconds: 60 * 60 * 24 * 365
                            }
                        }
                    },
                    {
                        // Cache JS and CSS files with StaleWhileRevalidate strategy
                        urlPattern: /\.(js|css)$/,
                        handler: 'StaleWhileRevalidate',
                        options: {
                            cacheName: 'static-assets',
                            expiration: {
                                maxEntries: 50,
                                maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days
                            }
                        }
                    },
                    {
                        // Cache API responses with NetworkFirst strategy
                        urlPattern: /^https:\/\/api\./,
                        handler: 'NetworkFirst',
                        options: {
                            cacheName: 'api-cache',
                            expiration: {
                                maxEntries: 20,
                                maxAgeSeconds: 60 * 60 // 1 hour
                            }
                        }
                    }
                ],
                // Skip waiting and claim clients for immediate updates
                skipWaiting: true,
                clientsClaim: true,
            },
            // Disable PWA in development
            devOptions: {
                enabled: false,
                type: 'module',
            },
        })
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        port: 5173,
        host: true,
        proxy: {
            '/auth': {
                target: 'http://localhost:3000',
                changeOrigin: true,
                rewrite: function (path) { return path.replace(/^\/auth/, '/api/auth'); },
            },
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: true,
        // Increase chunk size warning limit to 1000KB
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
            output: {
                manualChunks: {
                    // Split vendor chunks more granularly
                    'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                    'vendor-mui': ['@mui/material', '@emotion/react', '@emotion/styled'],
                    'vendor-icons': ['lucide-react'],
                    'vendor-utils': ['date-fns', 'axios', 'uuid'],
                    'vendor-animation': ['framer-motion'],
                    'vendor-forms': ['react-select'],
                    'vendor-toast': ['react-hot-toast'],
                    // Split by feature/module
                    'pages-leader': ['./src/pages/ProjectLeader'],
                    'pages-member': ['./src/pages/TeamMember'],
                    'pages-admin': ['./src/pages/Admin'],
                    'pages-auth': ['./src/pages/Auth'],
                    // Services and utilities
                    services: ['./src/services'],
                    hooks: ['./src/hooks'],
                    utils: ['./src/utils'],
                    components: ['./src/components'],
                },
                // Ensure consistent chunk naming
                chunkFileNames: 'assets/[name]-[hash].js',
                entryFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash].[ext]',
            },
        },
    },
    optimizeDeps: {
        include: ['react', 'react-dom', 'react-router-dom', 'axios', 'date-fns'],
        exclude: ['lucide-react'], // lucide-react is large, exclude from optimization
    },
});
