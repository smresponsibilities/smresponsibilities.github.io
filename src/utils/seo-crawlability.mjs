import { parse } from 'parse5';

const HTML = 'http://www.w3.org/1999/xhtml';
const NOFOLLOW = /(?:^|\s)nofollow(?:\s|$)/i;
const attribute = (node, name) => node.attrs?.find(a => a.name === name && !a.namespace)?.value;

function* elements(node) {
  // The inert template content is intentionally not traversed. This measures anchors
  // in the static page, not links that JavaScript may render later.
  if (node.tagName && node.namespaceURI === HTML) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

function siteUrl(href, base, origin) {
  if (!href?.trim()) return null;
  try {
    const url = new URL(href, base);
    return url.origin === origin && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function crawlableAnchors(html, pageUrl) {
  const current = new URL(pageUrl);
  const nodes = [...elements(parse(html))];
  const firstBase = nodes.find(node => node.tagName === 'base' && attribute(node, 'href') !== undefined);
  let base = current;
  if (firstBase) {
    try {
      const candidate = new URL(attribute(firstBase, 'href'), current);
      if (candidate.protocol === 'http:' || candidate.protocol === 'https:') base = candidate;
    } catch {
      // An invalid base leaves links relative to the document.
    }
  }
  const paths = new Set();
  for (const node of nodes) {
    if (node.tagName !== 'a' || attribute(node, 'download') !== undefined ||
      NOFOLLOW.test(attribute(node, 'rel') ?? '')) continue;
    const url = siteUrl(attribute(node, 'href'), base, current.origin);
    if (url) paths.add(url.pathname);
  }
  return paths;
}

export function createCrawlGraph(pages, origin) {
  const byPath = new Map();
  for (const [route, { rel }] of pages) {
    byPath.set(route, route);
    byPath.set('/' + rel, route);
    if (route !== '/' && route.endsWith('/')) byPath.set(route.slice(0, -1), route);
  }
  const links = new Map();
  const inbound = new Map([...pages.keys()].map(route => [route, new Set()]));
  for (const [route, { html }] of pages) {
    const targets = new Set();
    for (const pathname of crawlableAnchors(html, new URL(route, origin))) {
      const target = byPath.get(pathname);
      if (!target || target === route) continue;
      targets.add(target);
      inbound.get(target).add(route);
    }
    links.set(route, targets);
  }
  const reachable = new Set(['/']);
  const queue = ['/'];
  for (let i = 0; i < queue.length; i++) {
    for (const target of links.get(queue[i]) ?? []) {
      if (reachable.has(target)) continue;
      reachable.add(target);
      queue.push(target);
    }
  }
  return { reachable, inbound };
}
