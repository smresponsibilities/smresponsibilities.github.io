// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { hiringProfiles, hiringProfilePath } from './src/data/hiring.ts';

import { getDaySolution, isIndexableDay } from './src/utils/day-indexability.mjs';
const hiringPaths = new Set(hiringProfiles.map(hiringProfilePath));
const hiringGuidePath = '/blog/best-backend-and-data-engineer-in-bengaluru/';

// Recorded material page updates, never the current build timestamp.
const materialUpdates = new Map([
  ...[
    '/games/', '/tools/', '/postie/', '/productivity-caller-simulator/',
    '/candy-elimination-game/', '/water-pouring-game/',
    '/linkedin-business-card-animation/', '/wordle-simulator/', '/bouquet/',
    '/clickless/', '/clickless/install/', '/clickless/how-to-control-mouse-with-keyboard-on-windows/',
    '/clickless/warpd-alternative-for-windows/', '/clickless/mouseless-alternative/',
    '/blog/candy-elimination-probability/', '/flight-sun-tracker/', '/projects/flight-sun-tracker/',
  ].map(route => [route, '2026-12-17']),
]);

// https://astro.build/config
export default defineConfig({
  site: 'https://shivammahajan.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      customPages: ['https://shivammahajan.com/postie/', 'https://shivammahajan.com/productivity-caller-simulator/', 'https://shivammahajan.com/candy-elimination-game/', 'https://shivammahajan.com/water-pouring-game/', 'https://shivammahajan.com/linkedin-business-card-animation/', 'https://shivammahajan.com/clickless/', 'https://shivammahajan.com/clickless/how-to-control-mouse-with-keyboard-on-windows/', 'https://shivammahajan.com/clickless/warpd-alternative-for-windows/', 'https://shivammahajan.com/clickless/install/', 'https://shivammahajan.com/clickless/mouseless-alternative/', 'https://shivammahajan.com/bouquet/', 'https://shivammahajan.com/wordle-simulator/', 'https://shivammahajan.com/repotidy/'],
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const day = pathname.match(/^\/blog\/day-(\d+)\/?$/);
        const lastmod = (day ? getDaySolution(Number(day[1]))?.updatedAt : undefined) ?? materialUpdates.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
      filter: (page) => {
        const pathname = new URL(page).pathname;
        if (hiringPaths.has(pathname) || pathname === hiringGuidePath) return false;
        // Month views remain available for browsing; chapter archives are the indexed view.
        if (pathname.startsWith('/blog/month/')) return false;
        const dailyRoute = pathname.match(/^\/blog\/day-(\d+)\/?$/);
        if (dailyRoute && !isIndexableDay(Number(dailyRoute[1]))) return false;
        // Exclude paginated subpages (/2/, /3/ etc.) - canonical root pages are indexed
        if (/\/blog\/archive\/[^\/]+\/\d+\/?$/.test(page)) return false;
        // Exclude test previews, prototypes, and app-store utility pages
        if (page.includes('/timelines')) return false;
        if (page.includes('/casing-proto')) return false;
        if (page.includes('/generation-device')) return false;
        if (pathname.startsWith('/projects/cat-caller/')) return false;
        return true;
      },
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
});
