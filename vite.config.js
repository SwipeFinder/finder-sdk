import { defineConfig } from 'vite';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));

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

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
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
  plugins: [
    {
      name: 'transform-env-js-dev',
      configureServer(server) {
        // Transform env.js during development to use environment variables
        server.middlewares.use((req, res, next) => {
          if (req.url === '/env.js') {
            const envContent = `var SWIPEFINDER_BACKEND_URL = '${process.env.SWIPEFINDER_BACKEND_URL || 'http://localhost:3000'}';
var SWIPEFINDER_CAMPAIGN_MONITOR_URL = '${process.env.SWIPEFINDER_CAMPAIGN_MONITOR_URL || 'https://j8ipmwu577.execute-api.eu-north-1.amazonaws.com/test/ad-unit-event'}';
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
        // Generate env.js with actual environment variables for build
        const envContent = `var SWIPEFINDER_BACKEND_URL = '${process.env.SWIPEFINDER_BACKEND_URL || 'http://localhost:3000'}';
var SWIPEFINDER_CAMPAIGN_MONITOR_URL = '${process.env.SWIPEFINDER_CAMPAIGN_MONITOR_URL || 'https://swipefinder-campaign-monitor.dev-50f.workers.dev'}';
var SWIPEFINDER_CAMPAIGN_ID = '${process.env.SWIPEFINDER_CAMPAIGN_ID || ''}';
var SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT = ${process.env.SWIPEFINDER_CAMPAIGN_VERIFY_CONSENT === 'true' ? 'true' : 'false'};
var SWIPEFINDER_SHOW_TOUCH_STATS = ${process.env.SWIPEFINDER_SHOW_TOUCH_STATS === 'true' ? 'true' : 'false'};
var SWIPEFINDER_DISABLE_AUTO_UNMUTE = ${process.env.SWIPEFINDER_DISABLE_AUTO_UNMUTE === 'true' ? 'true' : 'false'};`;
        
        const destPath = resolve(__dirname, 'dist/env.js');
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
});
