/* Paste is a text-to-template conversion. This module has no I/O or shell adapter. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory(require('./workspace.js'));
    else root.PostieCurl = factory(root.Postie);
})(globalThis, function (P) {
    'use strict';
    const limit = 192 * 1024;
    const fail = message => { throw Error(message); };
    function words(source) {
        if (typeof source !== 'string' || source.length > limit) fail('Command exceeds 192 KiB.');
        const s = source.replace(/\r\n/g, '\n').trim();
        if (/[\x00-\x08\x0b-\x1f\x7f]/.test(s)) fail('Unsupported control character.');
        let quote='', word='', active=false, end=false;
        const out=[];
        const push=()=>{if(active){out.push(word); if(out.length>320)fail('Too many arguments.');word='';active=false;}};
        for(let i=0;i<s.length;i++){
            const c=s[i];
            if(end) { if(!/\s/.test(c))fail('Paste one command; join wrapped lines with a backslash.');continue; }
            if(quote==="'"){if(c===quote)quote='';else word+=c;continue;}
            if(c==='\\'){
                if(++i===s.length)fail('Incomplete escape.');
                const n=s[i];
                if(n==='\n')continue;
                if(quote && !['"','\\','$','`'].includes(n))word+='\\';
                word+=n; active=true;continue;
            }
            if(c==='$'||c==='`')fail('Shell expansion is not supported. Paste literal values.');
            if(quote){if(c===quote)quote='';else word+=c;continue;}
            if(c==="'"||c==='"'){quote=c;active=true;continue;}
            if(c==='\n'){push();end=true;continue;}
            if(c===' '||c==='\t'){push();continue;}
            if(/[;&|<>()*?\[\]{}~!#]/.test(c))fail('Shell operators and patterns are not supported. Quote literal URLs and data.');
            word+=c;active=true;
        }
        if(quote)fail('Unclosed quote.');push();return out;
    }
    const browserHeader = /^(?:accept-(?:charset|encoding)|access-control-request-(?:headers|method)|connection|content-length|cookie2?|date|dnt|expect|host|keep-alive|origin|permissions-policy|referer|te|trailer|transfer-encoding|upgrade|user-agent|via|proxy-.*|sec-.*|x-(?:http-)?method(?:-override)?)$/i;
    function parse(source, reserved=[]) {
        const argv=words(source); if(argv.shift()!=='curl')fail('Start with curl and one HTTP(S) URL.');
        let url, method, payload, dataFlag, jsonFlag=false;
        const headers=[], notes=[], used=new Set(reserved);
        let next=1;
        const hide=(k,v)=>{
            if(!v||!P.sensitiveName(k))return v;
            let key; do {key='curlSecret'+next++;}while(used.has(key));used.add(key);
            const scheme=/^authorization$/i.test(k) && v.match(/^(Bearer|Basic|Token) +/i);
            notes.push('Set '+key+' in your environment; the pasted credential was discarded.');
            return (scheme?scheme[0]:'')+'{{'+key+'}}';
        };
        const setUrl=v=>{if(url!==undefined)fail('Import one URL at a time.');url=v;};
        const has=k=>headers.some(([n])=>n.toLowerCase()===k);
        for(let i=0;i<argv.length;i++){
            const arg=argv[i];let flag=arg, inline;
            if(arg.startsWith('--')&&arg.includes('=')){const cut=arg.indexOf('=');flag=arg.slice(0,cut);inline=arg.slice(cut+1);}
            else if(/^-[XHd].+/.test(arg)){flag=arg.slice(0,2);inline=arg.slice(2);}
            const value=()=>{if(inline!==undefined)return inline;if(++i>=argv.length)fail('A cURL option is missing its value.');return argv[i];};
            if(flag==='--url')setUrl(value());
            else if(['-X','--request'].includes(flag)){
                if(method!==undefined)fail('Use one explicit method.');method=value();if(!P.methods.includes(method))fail('That HTTP method is not supported.');
            }else if(['-H','--header'].includes(flag)){
                const h=value(), at=h.indexOf(':');
                if(at<=0||/[\r\n]/.test(h))fail('Use a literal Name: value header, not a file or header-removal directive.');
                const k=h.slice(0,at),v=h.slice(at+1).trim();
                if(!/^[!#$%&'*+.^_`|~0-9a-zA-Z-]+$/.test(k) || !v || browserHeader.test(k) || has(k.toLowerCase()))fail('Empty, repeated, or browser-controlled headers cannot be replayed faithfully.');
                headers.push([k,hide(k,v)]);
            }else if(['-d','--data','--data-raw','--data-binary','--json'].includes(flag)){
                if(dataFlag)fail('Combine data into one literal body before importing.');
                payload=value();dataFlag=flag;jsonFlag=flag==='--json';
                if(!payload || (flag!=='--data-raw' && payload.startsWith('@')))fail('Empty body directives, files and stdin are not supported.');
            }else if(flag.startsWith('-'))fail('Unsupported cURL option. Import one HTTP request without transfer, cookie, or transport options.');
            else setUrl(arg);
        }
        if(!url || !/^https?:\/\//i.test(url)||/[\s\\]/.test(url))fail('Use a complete HTTP(S) URL.');
        if(argv.some(v=>v.includes('{{')))fail('Paste literal values; add workspace variables after import.');
        let u;try{u=new URL(url);}catch{fail('Invalid HTTP(S) URL.');}
        if(u.username||u.password||url.includes('#'))fail('Embedded credentials and fragments are not supported.');
        if(/[{}\[\]]/.test(url.replace(/^https?:\/\/\[[0-9a-f:.]+\]/i,'https://ipv6')))fail('cURL URL globbing is not supported.');
        const m=method || (dataFlag?'POST':'GET');
        if(dataFlag&&!P.supportsBody(m))fail('This method cannot carry a body in the browser.');
        if(jsonFlag&&!has('accept'))headers.push(['Accept','application/json']);
        if(dataFlag&&!has('content-type'))headers.push(['Content-Type',jsonFlag?'application/json':'application/x-www-form-urlencoded']);
        const ct=(headers.find(([k])=>k.toLowerCase()==='content-type')?.[1]||'').split(';')[0].trim().toLowerCase();
        // Keep JSON text byte-faithful; parsing then stringifying would round large integers and alter whitespace.
        const isJson=ct.endsWith('/json')||ct.endsWith('+json');
        if(dataFlag && !isJson && ct!=='application/x-www-form-urlencoded')fail('Use JSON or URL-encoded data. Other body types must be entered manually.');
        if(dataFlag && (isJson || /^[\s]*[\[{]/.test(payload))){
            try{JSON.parse(payload);}catch{fail('Invalid JSON request body.');}
            // Inspect every member name in the original text, including shadowed/escaped duplicate keys.
            for(const match of payload.matchAll(/("(?:[^"\\]|\\.)*")\s*:/g)){
                if(P.sensitiveName(JSON.parse(match[1])))fail('Remove credential fields from the body before importing; use a session variable in the editor.');
            }
        }else if(dataFlag){
            for(const [k,v] of new URLSearchParams(payload))if(v&&P.sensitiveName(k))fail('Remove credentials from the form body before importing.');
        }
        let endpoint=u.href, query=[];
        if(u.search){
            const qp=[...u.searchParams];
            if(qp.some(pair=>pair.some(v=>v.includes('{{'))))fail('Add workspace variables after import.');
            if(qp.every(([k])=>k&&k===k.trim()) && u.search.slice(1)===u.searchParams.toString()){
                query=qp.map(([k,v])=>[k,hide(k,v)]);endpoint=u.href.split('?')[0];
            }else{
                if(qp.some(([k,v])=>v && P.sensitiveName(k)))fail('Normalize the encoded query or remove its credentials before importing.');
                notes.push('The query keeps its original encoding in Endpoint rather than rewriting it as rows.');
            }
        }
        return {request:P.request({method:m,url:endpoint,headers,query,mode:'text',body:payload||''}), notes};
    }
    return {parse,limit};
});
