import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import specificityBoost from './postcss/specificityBoost.js';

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

// Raises the specificity of all CSS-module rules so publisher stylesheets can't
// override the widget (see postcss/specificityBoost.js). Shared with Storybook so
// stories render with the same cascade as the published bundle.
const css = {
  postcss: {
    plugins: [specificityBoost()],
  },
};

// Shared SDK build options
const sdkBuildBase = {
  root: 'src',
  css,
  publicDir: '../public',
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: '../dist',
    emptyOutDir: false, // Each SDK variant is built separately into the same dist/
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
export default defineConfig(() => {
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
  
  // No SDK build requested (e.g. Storybook loading this file): only the CSS pipeline.
  return { css };
});
