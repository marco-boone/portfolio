import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

export default defineConfig({
  // ...
  integrations: [tailwind(), react(), mdx({
    // Footnotes ([^1] in .mdx) render as a titled appendix at the bottom of the page
    remarkRehype: { footnoteLabel: 'Appendix', footnoteBackLabel: 'back to text' },
  })],
  redirects: {
    '/projects': '/#projects',
  },
  // ...
});