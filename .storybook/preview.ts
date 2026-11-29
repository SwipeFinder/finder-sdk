import type { Preview } from '@storybook/react-vite';
import '../src/global.css';

// Load hls-video-element for VideoCard component
if (typeof window !== 'undefined' && !customElements.get('hls-video')) {
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://cdn.jsdelivr.net/npm/hls-video-element@1.1/+esm';
  script.async = true;
  document.head.appendChild(script);
}

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    options: {
      storySort: {
        method: 'alphabetical',
        order: ['SDK', 'Containers', 'Components'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
