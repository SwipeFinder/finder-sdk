import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Plugin to inject CSS into JS bundle
function injectCssPlugin() {
  return {
    name: 'inject-css',
    enforce: 'post',
    generateBundle(options, bundle) {
      // Find CSS files in the bundle
      const cssFiles = Object.keys(bundle).filter(file => file.endsWith('.css'));
      
      if (cssFiles.length === 0) return;
      
      // Read all CSS content
      let cssContent = '';
      cssFiles.forEach(file => {
        const cssAsset = bundle[file];
        if (cssAsset && cssAsset.type === 'asset' && typeof cssAsset.source === 'string') {
          cssContent += cssAsset.source + '\n';
        }
      });
      
      if (!cssContent) return;
      
      // Find the main JS bundle files
      const jsFiles = Object.keys(bundle).filter(file => 
        file.endsWith('.js') && bundle[file].type === 'chunk'
      );
      
      // Inject CSS into each JS bundle and remove CSS files
      jsFiles.forEach(file => {
        const chunk = bundle[file];
        if (chunk && chunk.type === 'chunk' && chunk.code) {
          // Create minified code to inject CSS at runtime
          const cssInjectionCode = `(function(){if(typeof document!=="undefined"){var s=document.createElement("style");s.textContent=${JSON.stringify(cssContent.trim())};document.head.appendChild(s);}})();`;
          // Prepend CSS injection code to the bundle
          chunk.code = cssInjectionCode + chunk.code;
        }
      });
      
      // Remove CSS files from bundle
      cssFiles.forEach(file => {
        delete bundle[file];
      });
    }
  };
}

// Discovers all TypeScript files in root of provider-specific-scripts directory
function getProviderSpecificScripts() {
  const scriptsDir = resolve(__dirname, 'src/provider-specific-scripts');
  if (!fs.existsSync(scriptsDir)) {
    return {};
  }
  
  const files = fs.readdirSync(scriptsDir)
    .filter(file => file.endsWith('.ts'))
    .map(file => {
      const name = file.replace('.ts', '');
      return [`provider-specific-scripts/${name}`, resolve(scriptsDir, file)];
    });
  
  return Object.fromEntries(files);
}

// Base config for the main app
const mainAppConfig = {
  root: 'src',
  publicDir: '../public',
  base: './',
  define: {
    '__SWIPEFINDER_CAMPAIGN_MONITOR_URL__': JSON.stringify(process.env.SWIPEFINDER_CAMPAIGN_MONITOR_URL || ''),
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsDir: '', // Umieszcza assety bezpośrednio w katalogu dist
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      },
      format: {
        comments: false
      }
    },
    cssMinify: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        ...getProviderSpecificScripts()
      },
      output: {
        manualChunks: undefined,
        assetFileNames: '[name].[ext]', // Usuwa hash z nazw plików
        chunkFileNames: '[name].js', // Usuwa hash z nazw chunków
        entryFileNames: (chunkInfo) => {
          // Keep provider-specific-scripts in their own directory
          if (chunkInfo.name.startsWith('provider-specific-scripts/')) {
            const fileName = chunkInfo.name.split('/').pop();
            return `provider-specific-scripts/${fileName}.js`;
          }
          return '[name].js';
        }
      }
    }
  },
};

// Shared SDK build options
const sdkBuildBase = {
  root: 'src',
  publicDir: '../public',
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    '__SWIPEFINDER_CAMPAIGN_MONITOR_URL__': JSON.stringify(process.env.SWIPEFINDER_CAMPAIGN_MONITOR_URL || ''),
  },
  build: {
    outDir: '../dist',
    emptyOutDir: false, // Don't empty dist when building SDK (preserve main app build)
    cssCodeSplit: false, // Don't split CSS into separate files
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      },
      format: {
        comments: false
      }
    },
    cssMinify: true,
  },
};

// SDK build config for ESM — React is externalized (consumers provide their own React)
const sdkEsmConfig = {
  ...sdkBuildBase,
  build: {
    ...sdkBuildBase.build,
    lib: {
      entry: resolve(__dirname, 'src/sdk/index.ts'),
      name: 'SwipeFinderSDK',
      formats: ['es'],
      fileName: () => 'finder-sdk.esm.js',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
      output: {
        manualChunks: undefined,
        globals: {
          'react': 'React',
          'react-dom': 'ReactDOM',
          'react-dom/client': 'ReactDOM',
          'react/jsx-runtime': 'ReactJSXRuntime'
        }
      }
    }
  },
};

// SDK build config for UMD — React is BUNDLED so it works standalone via <script> tag
const sdkUmdConfig = {
  ...sdkBuildBase,
  build: {
    ...sdkBuildBase.build,
    lib: {
      entry: resolve(__dirname, 'src/sdk/index.ts'),
      name: 'SwipeFinderSDK',
      formats: ['umd'],
      fileName: () => 'finder-sdk.umd.js',
    },
    rollupOptions: {
      // No externals — React and ReactDOM are bundled into the UMD file
      output: {
        manualChunks: undefined,
      }
    }
  },
};


// Launcher build config — self-initializing IIFE bundle (React bundled) served
// as a single sdk.js file that publishers load via a small snippet / GTM.
const sdkLauncherConfig = {
  ...sdkBuildBase,
  build: {
    ...sdkBuildBase.build,
    lib: {
      entry: resolve(__dirname, 'src/sdk/loader.ts'),
      name: 'SwipeFinderLoader',
      formats: ['iife'],
      fileName: () => 'sdk.js',
    },
    rollupOptions: {
      // No externals — fully standalone
      output: {
        manualChunks: undefined,
      }
    }
  },
};


// Export config based on build mode
export default defineConfig(({ command, mode }) => {
  const buildSdk = process.env.BUILD_SDK;
  const isSdkBuild = buildSdk === 'true' || buildSdk === 'esm' || buildSdk === 'umd' || buildSdk === 'launcher' || process.argv.includes('--sdk');

  if (isSdkBuild) {
    // BUILD_SDK=umd → UMD only (React bundled, works with <script> tag)
    // BUILD_SDK=esm → ESM only (React external)
    // BUILD_SDK=launcher → self-initializing sdk.js (floating button + modal)
    // BUILD_SDK=true → ESM build (UMD is built in a separate step via build:sdk script)
    const config = buildSdk === 'umd' ? sdkUmdConfig : buildSdk === 'launcher' ? sdkLauncherConfig : sdkEsmConfig;
    return {
      ...config,
      plugins: [
        injectCssPlugin(),
      ],
    };
  }
  
  return {
    ...mainAppConfig,
    plugins: [
      {
        name: 'transform-env-js-dev',
      configureServer(server) {
        // Transform env.js during development to use environment variables
        server.middlewares.use((req, res, next) => {
          if (req.url === '/env.js') {
            const envContent = `var SWIPEFINDER_BACKEND_URL = '${process.env.SWIPEFINDER_BACKEND_URL || 'http://localhost:3000'}';
var SWIPEFINDER_CAMPAIGN_MONITOR_URL = '${process.env.SWIPEFINDER_CAMPAIGN_MONITOR_URL || 'https://u3w4zsnjq2.execute-api.eu-north-1.amazonaws.com/test/ad-unit-event'}';
var SWIPEFINDER_CAMPAIGN_ID = '${process.env.SWIPEFINDER_CAMPAIGN_ID || ''}';
var SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT = ${process.env.SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT === 'true' ? 'true' : 'false'};
var SWIPEFINDER_SHOW_TOUCH_STATS = ${process.env.SWIPEFINDER_SHOW_TOUCH_STATS === 'true' ? 'true' : 'false'};
var SWIPEFINDER_DISABLE_AUTO_UNMUTE = ${process.env.SWIPEFINDER_DISABLE_AUTO_UNMUTE === 'true' ? 'true' : 'false'};`;
            
            res.setHeader('Content-Type', 'application/javascript');
            res.end(envContent);
            console.log('📝 Served env.js with environment variables for development');
            return;
          }
          next();
        });
      }
    },
    {
      name: 'generate-env-js',
      closeBundle() {
        // Skip env.js generation for Storybook builds
        if (process.env.STORYBOOK === 'true') {
          return;
        }

        // Generate env.js with actual environment variables for build
        const envContent = `var SWIPEFINDER_BACKEND_URL = '${process.env.SWIPEFINDER_BACKEND_URL || 'http://localhost:3000'}';
var SWIPEFINDER_CAMPAIGN_MONITOR_URL = '${process.env.SWIPEFINDER_CAMPAIGN_MONITOR_URL || 'https://swipefinder-campaign-monitor.dev-50f.workers.dev'}';
var SWIPEFINDER_CAMPAIGN_ID = '${process.env.SWIPEFINDER_CAMPAIGN_ID || ''}';
var SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT = ${process.env.SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT === 'true' ? 'true' : 'false'};
var SWIPEFINDER_SHOW_TOUCH_STATS = ${process.env.SWIPEFINDER_SHOW_TOUCH_STATS === 'true' ? 'true' : 'false'};
var SWIPEFINDER_DISABLE_AUTO_UNMUTE = ${process.env.SWIPEFINDER_DISABLE_AUTO_UNMUTE === 'true' ? 'true' : 'false'};`;

        const distDir = resolve(__dirname, 'dist');
        if (!fs.existsSync(distDir)) {
          fs.mkdirSync(distDir, { recursive: true });
        }
        const destPath = resolve(distDir, 'env.js');
        fs.writeFileSync(destPath, envContent);
        console.log('✅ env.js generated with environment variables');
      }
    },
    {
      name: 'query-string-versioning',
      closeBundle() {
        // Generate version based on Vercel deployment info or fallback to timestamp
        let version;
        
        if (process.env.VERCEL_GIT_COMMIT_SHA) {
          // Use Git commit SHA from Vercel (first 8 characters)
          version = process.env.VERCEL_GIT_COMMIT_SHA.substring(0, 8);
        } else if (process.env.VERCEL_DEPLOYMENT_ID) {
          // Use Vercel deployment ID (first 8 characters)
          version = process.env.VERCEL_DEPLOYMENT_ID.substring(0, 8);
        } else {
          // Fallback to timestamp-based hash for local builds
          version = crypto.createHash('md5').update(Date.now().toString()).digest('hex').substring(0, 8);
        }
        
        // Read the generated HTML file
        const htmlPath = resolve(__dirname, 'dist/index.html');
        if (fs.existsSync(htmlPath)) {
          let htmlContent = fs.readFileSync(htmlPath, 'utf-8');
          
          // Transform .ts references to .js and add version query string to CSS and JS files
          htmlContent = htmlContent
            .replace(/(src="[^"]*\.ts)"/g, (match, p1) => `${p1.replace('.ts', '.js')}"`) // Transform .ts to .js
            .replace(/(href="[^"]*\.css)"/g, `$1?v=${version}"`)
            .replace(/(src="[^"]*\.js)"/g, `$1?v=${version}"`);
            
          // Handle dynamically loaded scripts in JavaScript code (more specific pattern)
          htmlContent = htmlContent
            .replace(/script\.src\s*=\s*['"]\.\/provider-specific-scripts\/[^'"]*\.ts['"]/g, (match) => 
              match.replace('.ts', '.js')
            );
          
          // Write the updated HTML back
          fs.writeFileSync(htmlPath, htmlContent);
          
          // Log which versioning method was used
          if (process.env.VERCEL_GIT_COMMIT_SHA) {
            console.log(`✅ Assets versioned with Git commit SHA: v=${version}`);
          } else if (process.env.VERCEL_DEPLOYMENT_ID) {
            console.log(`✅ Assets versioned with Vercel deployment ID: v=${version}`);
          } else {
            console.log(`✅ Assets versioned with timestamp hash: v=${version}`);
          }
        }
      }
    }
    ],
    server: {
      port: 3010,
      open: true,
      watch: {
        usePolling: true,
      },
    },
  };
});
