import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const origin = 'https://shivammahajan.com';
const author = () => ({ '@id': origin + '/#shivam-mahajan' });
const website = () => ({ '@id': origin + '/#website' });
const articleTypes = new Set(['Article', 'BlogPosting', 'TechArticle']);
const appTypes = new Set(['VideoGame', 'WebApplication', 'SoftwareApplication']);

// Keep separate from image generation: this reads the actual published asset header.
export function imageDimensions(bytes) {
  if (bytes.length >= 24 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
      && bytes.toString('ascii', 12, 16) === 'IHDR') {
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  }
  if (bytes.length >= 4 && bytes.readUInt16BE(0) === 0xffd8) {
    for (let p = 2; p + 9 < bytes.length && bytes[p] === 0xff;) {
      const tag = bytes[p + 1];
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(tag)) {
        return [bytes.readUInt16BE(p + 7), bytes.readUInt16BE(p + 5)];
      }
      if ([0xda, 0xd9].includes(tag)) break;
      const size = bytes.readUInt16BE(p + 2);
      if (size < 2) break;
      p += size + 2;
    }
  }
  if (bytes.length >= 30 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = bytes.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
    if (chunk === 'VP8L' && bytes[20] === 0x2f) {
      const bits = bytes.readUInt32LE(21);
      return [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
    }
    if (chunk === 'VP8 ' && bytes.readUIntLE(23, 3) === 0x2a019d) {
      return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
    }
  }
  throw new Error('Unsupported social image header');
}

const sizes = new Map();
const commonAlts = new Map([
  ['/backgrounds/pixel-day.png', 'Pixel art of blue sky and clouds above a green field'],
  ['/peony-gold-1200x630.png', 'Dark peony illustration on a gold background'],
]);
export function socialAsset(image, fallbackAlt) {
  const url = new URL(image);
  if (url.origin !== origin || url.search || url.hash) throw new Error('Expected a local, versioned social asset: ' + image);
  const path = decodeURIComponent(url.pathname);
  const publicDir = resolve('public');
  const file = resolve(publicDir, '.' + path);
  if (!file.startsWith(publicDir + sep)) throw new Error('Invalid social asset path: ' + path);
  if (!sizes.has(file)) sizes.set(file, imageDimensions(readFileSync(file)));
  return { dimensions: sizes.get(file), alt: commonAlts.get(path) ?? fallbackAlt };
}

const isType = (node, set) => [node['@type']].flat().some(type => set.has(type));
const nonempty = str => typeof str === 'string' && str.trim();
const buildCrumbs = (canonical, title) => {
  const { pathname } = new URL(canonical);
  const items = [["SM’S DEX", origin + '/']];
  if (pathname.startsWith('/blog/') && pathname !== '/blog/') items.push(['Days of Code', origin + '/blog/']);
  if (pathname.startsWith('/projects/') && pathname !== '/projects/') items.push(['Projects', origin + '/projects/']);
  items.push([title.split(' | Shivam Mahajan')[0], canonical]);
  return {
    '@type': 'BreadcrumbList',
    '@id': canonical + '#breadcrumb',
    itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
};

export function enrichPageGraph(page, { canonical, title, image }) {
  const graph = page['@graph'].map(node => {
    if (isType(node, articleTypes)) {
      return {
        ...node,
        inLanguage: 'en',
        isAccessibleForFree: true,
        author: node.author ?? author(),
        publisher: node.publisher ?? author(),
        isPartOf: node.isPartOf ?? website(),
        mainEntityOfPage: node.mainEntityOfPage ?? { '@id': canonical },
        image: node.image ?? image,
      };
    }
    if (isType(node, appTypes)) {
      const next = { ...node, inLanguage: 'en', author: node.author ?? author() };
      // The public simulator is free. Do not copy its price onto the Android product.
      if (node.name === 'Productivity Caller') {
        delete next.offers;
        delete next.isAccessibleForFree;
      } else if (next.offers && next.offers.price !== undefined && Number(next.offers.price) === 0
                 && next.offers.priceCurrency === 'USD') {
        next.isAccessibleForFree = true;
      }
      return next;
    }
    return node;
  });
  if (new URL(canonical).pathname !== '/' && !graph.some(node => [node['@type']].flat().includes('BreadcrumbList'))) {
    if (!nonempty(title)) throw new Error('Breadcrumb title missing for ' + canonical);
    graph.push(buildCrumbs(canonical, title));
  }
  return { ...page, '@graph': graph };
}
