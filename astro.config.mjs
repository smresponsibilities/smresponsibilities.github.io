// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { hiringProfiles, hiringProfilePath, hiringProfilesUpdated } from './src/data/hiring.ts';

const hiringPaths = new Set(hiringProfiles.map(hiringProfilePath));
const hiringGuidePath = '/blog/best-backend-and-data-engineer-in-bengaluru/';

// https://astro.build/config
export default defineConfig({
  site: 'https://shivammahajan.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      customPages: ['https://shivammahajan.com/postie/', 'https://shivammahajan.com/productivity-caller-simulator/', 'https://shivammahajan.com/candy-elimination-game/', 'https://shivammahajan.com/water-pouring-game/', 'https://shivammahajan.com/linkedin-business-card-animation/', 'https://shivammahajan.com/clickless/', 'https://shivammahajan.com/clickless/how-to-control-mouse-with-keyboard-on-windows/', 'https://shivammahajan.com/clickless/warpd-alternative-for-windows/', 'https://shivammahajan.com/clickless/install/', 'https://shivammahajan.com/clickless/mouseless-alternative/', 'https://shivammahajan.com/bouquet/', 'https://shivammahajan.com/wordle-simulator/'],
      serialize(item) {
        if (new URL(item.url).pathname === '/candy-elimination-game/') return { ...item, lastmod: '2026-12-16' };
        // Update only when the game content or structured data changes materially.
        if (new URL(item.url).pathname === '/water-pouring-game/') {
          return { ...item, lastmod: '2026-12-16' };
        }
        if (new URL(item.url).pathname === hiringGuidePath) {
          return { ...item, lastmod: hiringProfilesUpdated };
        }
        return item;
      },
      filter: (page) => {
        if (hiringPaths.has(new URL(page).pathname)) return false;
        // Exclude paginated subpages (/2/, /3/ etc.) - canonical root pages are indexed
        if (/\/blog\/archive\/[^\/]+\/\d+\/?$/.test(page)) return false;
        // Exclude test previews and prototypes
        if (page.includes('/timelines')) return false;
        if (page.includes('/casing-proto')) return false;
        if (page.includes('/generation-device')) return false;
        return true;
      },
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
});
