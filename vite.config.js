// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig(function (_a) {
    var mode = _a.mode;
    return ({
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
                    navigateFallback: null,
                    cleanupOutdatedCaches: true,
                    maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
                    globPatterns: ['**/*.{js,css,ico,png,svg,woff2}'],
                    globIgnores: ['**/valley_of_death*.png'],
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
                            urlPattern: /\.(js|css)$/,
                            handler: 'StaleWhileRevalidate',
                            options: {
                                cacheName: 'static-assets',
                                expiration: {
                                    maxEntries: 50,
                                    maxAgeSeconds: 30 * 24 * 60 * 60
                                }
                            }
                        }
                    ],
                    skipWaiting: true,
                    clientsClaim: true,
                },
                devOptions: {
                    enabled: false,
                },
            })
        ],
        esbuild: {
            drop: mode === 'production' ? ['debugger'] : [],
            pure: mode === 'production' ? ['console.log', 'console.info', 'console.debug', 'console.trace'] : [],
        },
        resolve: {
            alias: {
                '@': path.resolve(__dirname, './src'),
            },
            dedupe: ['react', 'react-dom', 'react-router-dom'], // ✅ IMPORTANT FIX
        },
        server: {
            port: 5173,
            strictPort: true,
            host: true,
            proxy: {
                '/auth': {
                    target: 'http://localhost:3000',
                    changeOrigin: true,
                    rewrite: function (path) { return path.replace(/^\/auth/, '/api/auth'); },
                },
                '/events-api': {
                    target: 'http://localhost:5000',
                    changeOrigin: true,
                },
                '/challenges': {
                    target: 'http://localhost:5000',
                    changeOrigin: true,
                },
                '/uploads': {
                    target: 'http://localhost:5000',
                    changeOrigin: true,
                },
            },
        },
        build: {
            outDir: 'dist',
            sourcemap: false,
            chunkSizeWarningLimit: 1000,
            rollupOptions: {
                output: {
                    chunkFileNames: 'assets/[name]-[hash].js',
                    entryFileNames: 'assets/[name]-[hash].js',
                    assetFileNames: 'assets/[name]-[hash].[ext]',
                    manualChunks: function (id) {
                        var normalized = id.replace(/\\/g, '/');
                        var lastNodeModulesIndex = normalized.lastIndexOf('/node_modules/');
                        if (lastNodeModulesIndex === -1)
                            return;
                        var afterNodeModules = normalized.slice(lastNodeModulesIndex + 14);
                        var parts = afterNodeModules.split('/');
                        var pkg = parts[0].startsWith('@') ? "".concat(parts[0], "/").concat(parts[1]) : parts[0];
                        // 1. React core runtime & routing must always be unified first to prevent multiple reconciler instances
                        if (pkg === 'react' ||
                            pkg === 'react-dom' ||
                            pkg === 'scheduler' ||
                            pkg === 'react-router' ||
                            pkg === 'react-router-dom') {
                            return 'vendor-react';
                        }
                        // 2. Heavy UI and visualization libraries
                        if (pkg.startsWith('@mui/') || pkg.startsWith('@emotion/')) {
                            return 'vendor-mui';
                        }
                        if (pkg === 'chart.js' || pkg === 'react-chartjs-2' || pkg === 'recharts') {
                            return 'vendor-charts';
                        }
                        if (pkg === 'framer-motion' || pkg === 'lucide-react') {
                            return 'vendor-motion';
                        }
                        if (pkg.startsWith('@dnd-kit/')) {
                            return 'vendor-dnd';
                        }
                    },
                },
            },
        },
        optimizeDeps: {
            include: ['react', 'react-dom', 'react-router-dom', 'framer-motion'], // ✅ IMPORTANT FIX
        },
    });
});
