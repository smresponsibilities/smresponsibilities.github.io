/* Shared by the static UI and the Node tests. No storage or network side effects. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.Postie = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
    'use strict';
    const format = 'postie/collection@1';
    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
    const exportLimit = 1024 * 1024;
    const token = /{{([A-Za-z_][A-Za-z0-9_]{0,63})}}/g;
    const sensitive = /authorization|cookie|password|passwd|credential|api.?key|token|secret|session.?id|signature/i;
    const headerName = /^[!#$%&'*+.^_\x60|~0-9a-zA-Z-]+$/;
    function check(ok, message) { if (!ok) throw Error(message); }
    function text(v, max) { check(typeof v === 'string' && v.length <= max, 'Invalid or oversized text field.'); return v; }
    function label(v) { let s = text(v, 80).trim(); check(s && !/[\x00-\x1f\x7f]/.test(s), 'Use a name of 1–80 characters.'); return s; }
    function pairs(v) {
        check(Array.isArray(v) && v.length <= 100, 'Use at most 100 rows.');
        return v.map(row => {
            check(Array.isArray(row) && row.length === 2, 'Invalid key/value row.');
            const key = text(row[0], 256).trim();
            check(key && !/[\r\n]/.test(key), 'A row is missing a valid key.');
            return [key, text(row[1], 8192)];
        });
    }
    function request(v) {
        check(v && methods.includes(v.method) && ['json','text'].includes(v.mode), 'Unsupported method or body type.');
        const url = text(v.url, 8192).trim();
        check(url && !/[\r\n]/.test(url), 'Enter an HTTP(S) URL or {{baseUrl}} path.');
        const headers = pairs(v.headers);
        for (const [key,val] of headers) check(headerName.test(key) && !/[\r\n]/.test(val), 'Invalid header name or value.');
        return {method:v.method, url, query:pairs(v.query), headers, mode:v.mode, body:text(v.body, 128 * 1024)};
    }
    const supportsBody = method => !['GET', 'HEAD'].includes(method);
    // A disabled body is a scratch draft for switching methods, not part of this request.
    function sentFields(r) { return supportsBody(r.method) ? r : {...r, body:''}; }
    function variables(r) {
        const values = [r.url, sentFields(r).body, ...r.headers.map(row => row[1]), ...r.query.map(row => row[1])];
        return [...new Set(values.flatMap(s => [...s.matchAll(token)].map(m => m[1])))].filter(k => k !== 'baseUrl');
    }
    function httpUrl(s) {
        let u;
        try { u = new URL(s); } catch { throw Error('Enter a complete HTTP(S) URL.'); }
        check(['http:','https:'].includes(u.protocol) && !u.username && !u.password, 'Use HTTP(S) without embedded credentials.');
        return u;
    }
    function baseUrl(s) {
        const u = httpUrl(s);
        check(!u.search && !u.hash, 'A base URL cannot contain a query or fragment.');
        return u.href.replace(/\/$/, '');
    }
    function multipartBody(text, fileField, attached) {
        const files = Array.from(attached);
        check(files.length <= 4 && files.reduce((n, f) => n + f.size, 0) <= 8 * 1024 * 1024,
            'Choose no more than four files and 8 MiB total.');
        check(new TextEncoder().encode(text).length <= 16 * 1024, 'Multipart text is limited to 16 KiB.');
        const fields = text.split(/\r?\n/).filter(line => line !== '');
        check(fields.length <= 32, 'Use at most 32 multipart text fields.');
        check(fields.length + files.length > 0, 'Add a multipart text field or choose a file.');
        const validName = name => /^[A-Za-z0-9_.\[\]-]{1,80}$/.test(name);
        const form = new FormData();
        for (const pair of fields) {
            const eq = pair.indexOf('=');
            check(eq > 0 && validName(pair.slice(0, eq)), 'Use name=value on each line, with a simple field name.');
            form.append(pair.slice(0, eq), pair.slice(eq + 1));
        }
        if (files.length) {
            check(validName(fileField), 'Enter a simple file field name.');
            for (const file of files) form.append(fileField, file);
        }
        return form;
    }
    function wire(data, base, values) {
        const r = request(sentFields(data));
        const keys = variables(r);
        const all = new Map(values || []);
        if (base) all.set('baseUrl', baseUrl(base));
        const sub = (str, encode = false) => {
            check(!str.replace(token, '').includes('{{'), 'Invalid variable reference. Use {{name}}.');
            const marked = str.replace(token, (m, key) => {
                check(all.has(key) && typeof all.get(key) === 'string' && all.get(key) !== '', 'Set a value for ' + key + ' in this environment.');
                return encode ? encodeURIComponent(all.get(key)) : all.get(key);
            });
            return marked;
        };
        if (keys.length) check(base, 'Select an environment with a trusted base URL before using variables.');
        // Validate the origin before adding dynamic params, headers or payload.
        // Keep the destination literal (or the selected base). Each other value is
        // data within a path segment or query field, not a new URL delimiter.
        const root = r.url.match(/^(?:{{baseUrl}}(?=[/?#]|$)|https?:\/\/[^/?#]*)/i)?.[0];
        check(root, 'Enter a complete HTTP(S) URL or start with {{baseUrl}}.');
        check(root === '{{baseUrl}}' || !root.includes('{{'), 'Use a literal host or the selected {{baseUrl}}.');
        const tail = r.url.slice(root.length);
        const path = tail.split(/[?#]/, 1)[0];
        for (const segment of path.split('/')) {
            if (segment.includes('{{')) check(!/^(?:\.|%2e){1,2}$/i.test(sub(segment, true)), 'A variable cannot resolve to a dot path segment.');
        }
        const u = httpUrl(sub(root) + sub(tail, true));
        if (keys.length) check(u.origin === httpUrl(base).origin, 'Request origin differs from the selected environment. Nothing was sent.');
        if (keys.length && u.protocol === 'http:') check(['localhost','127.0.0.1','[::1]'].includes(u.hostname), 'Use HTTPS for environment values, except on loopback.');
        for (const [key,val] of r.query) u.searchParams.append(key, sub(val));
        const headers = new Headers();
        for (const [key,val] of r.headers) headers.append(key, sub(val));
        const options = {method:r.method, headers, credentials:'omit', referrerPolicy:'no-referrer', redirect:'error'};
        if (supportsBody(r.method) && r.body !== '') {
            if (r.mode === 'json') {
                let parsed;
                try { parsed = JSON.parse(r.body); } catch { throw Error('Invalid JSON body. Quote strings and put variable references inside JSON strings.'); }
                options.body = JSON.stringify(parsed, (_, v) => typeof v === 'string' ? sub(v) : v);
            } else options.body = sub(r.body);
            if (!headers.has('Content-Type')) headers.set('Content-Type', r.mode === 'json' ? 'application/json' : 'text/plain');
        }
        return {url:u.href, options};
    }
    function placeholder(v) { return typeof v === 'string' && /^(?:(?:Bearer|Basic|Token)\s+)?{{[A-Za-z_][A-Za-z0-9_]{0,63}}}$/i.test(v.trim()); }
    function portable(r) {
        const safe = (k,v) => check(!sensitive.test(k) || v === '' || placeholder(v), 'Replace the literal in "' + k + '" with a {{variable}} before saving.');
        const u = httpUrl(r.url.replace(/^{{baseUrl}}(?=[/?#]|$)/, 'https://postie.invalid').replace(token, 'PostiePlaceholder'));
        // Examine the original decoded values, not the normalized placeholders.
        for (const [k,v] of new URLSearchParams(r.url.split('#')[0].split('?').slice(1).join('?'))) safe(k,v);
        check(!u.hash, 'Remove the fragment before saving a request.');
        for (const [k,v] of [...r.headers,...r.query]) safe(k,v);
        if (r.mode === 'json' && r.body) {
            let data;
            try { data = JSON.parse(r.body); } catch { throw Error('Fix the JSON body before saving.'); }
            const walk = value => { if (value && typeof value === 'object') for (const [k,v] of Object.entries(value)) { safe(k,v); walk(v); } };
            walk(data);
        }
        return r;
    }
    function entry(v) { return {folder:label(v.folder), name:label(v.name), request:portable(request(v.request))}; }
    function identity(v) { return JSON.stringify([v.folder.toLowerCase(),v.name.toLowerCase()]); }
    function pack(entries) {
        check(entries.length <= 200, 'A workspace holds at most 200 requests.');
        const data = JSON.stringify({format, requests:entries.map(entry)},null,2);
        check(new TextEncoder().encode(data).length <= exportLimit, 'Collection exceeds 1 MiB.');
        return data;
    }
    function unpack(raw) {
        check(typeof raw === 'string' && new TextEncoder().encode(raw).length <= exportLimit, 'Collection exceeds 1 MiB.');
        let data;
        try { data=JSON.parse(raw); } catch { throw Error('Collection is not valid JSON.'); }
        check(data && data.format === format && Array.isArray(data.requests) && data.requests.length <= 200, 'Not a version 1 Postie collection (maximum 200 requests).');
        const seen = new Set();
        return data.requests.map(v => {
            const item = entry(v), key = identity(item);
            check(!seen.has(key), 'Duplicate request name in this file.'); seen.add(key); return item;
        });
    }
    function merge(current, additions) {
        const known = new Map(current.map(v=>[identity(v),v])), next=[...current];
        for (const v of additions) {
            const prev = known.get(identity(v));
            if (prev) check(JSON.stringify(prev) === JSON.stringify(v), 'Name conflict: '+v.folder+' / '+v.name+'. Rename one copy first.');
            else { known.set(identity(v),v); next.push(v); }
        }
        pack(next); return next;
    }
    // Format the original JSON tokens: parsing then serializing rounds IDs, drops duplicate
    // keys, normalizes exponents and can reorder members. Formatting must change whitespace only.
    function formattedJson(raw,truncated=false){
        if(truncated||raw.length>256*1024||!/^\s*[\[{]/.test(raw))return null;
        try{JSON.parse(raw);}catch{return null;}
        const parts=raw.match(/"(?:\\.|[^"\\])*"|[{}\[\],:]|[^\s{}\[\],:"]+/g);
        const out=[];let depth=0,size=0;
        const line=n=>'\n'+'  '.repeat(n);
        for(let i=0;i<parts.length;i++){
            const t=parts[i],prev=parts[i-1],next=parts[i+1];let chunk=t;
            if(t==='{'||t==='['){if(++depth>64)return null;if(next!=='}'&&next!==']')chunk+=line(depth);}
            else if(t==='}'||t===']'){depth--;if(prev!=='{'&&prev!=='[')chunk=line(depth)+t;}
            else if(t===',')chunk+=line(depth);
            else if(t===':')chunk+=' ';
            if((size+=chunk.length)>1024*1024)return null;out.push(chunk);
        }
        return out.join('');
    }
    return {formattedJson, sensitiveName:name=>sensitive.test(name), format, methods, request, supportsBody, sentFields, variables, baseUrl, wire, multipartBody, entry, identity, pack, unpack, merge, exportLimit, label};
});
