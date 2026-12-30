'use strict';
(() => {
    const P=Postie, $=id=>document.getElementById(id), element=tag=>document.createElement(tag);
    const DATA='postie.collections.1', ENVS='postie.environments.1', HISTORY='requestHistory';
    const empty=()=>({method:'GET',url:'',query:[],headers:[],mode:'json',body:''});
    let items=[], snapshot=null, collectionOk=false, envs=[], envRaw=null, envOk=false, selected=null, dirty=false, flight=null;
    const sessions=new Map(); // secret values are memory-only and scoped to each environment
    const notice=s=>{$('notice').textContent=s;};
    const action=fn=>async()=>{try{await fn();}catch(e){notice(e.message || 'Operation failed.');}};
    const bind=(id,fn)=>$(id).addEventListener('click',action(fn));
    const env=()=>envs.find(e=>e.name===$('env').value);
    const rows=id=>Array.from($(id).children).map(row=>Array.from(row.querySelectorAll('input'),el=>el.value)).filter(([k,v])=>k||v);
    const multipart=()=>$('mode').value==='multipart';
    function draft(){return {method:$('method').value,url:$('url').value,query:rows('query'),headers:rows('headers'),mode:multipart()?'json':$('mode').value,body:multipart()?'':$('body').value};}
    let responseSource=null, responseText=null, formatted=null, original=false;
    function showSource(){
        $('responseContext').textContent=responseSource
            ? responseSource.summary + (responseSource.edited ? ' · Previous request: the editor changed after Send.' : '')
            : '';
    }
    function wireEdited(){if(responseSource&&!responseSource.edited){responseSource.edited=true;showSource();}}
    function syncBody(){
        const enabled=P.supportsBody($('method').value);
        $('mode').disabled=!enabled;
        $('body').disabled=!enabled||multipart();
        $('bodyEditor').hidden=multipart();
        $('multipart').hidden=!multipart()||!enabled;
        $('multipart').disabled=!enabled;
        $('bodyHint').textContent=enabled?'':$('method').value+' sends no body. Text stays here if you switch methods; it is not saved with this request.';
    }
    function changed(){dirty=true;wireEdited();syncBody();renderVars();}
    function row(id,k='',v=''){
        const box=element('div');box.className='row';
        const title=id==='query'?'Query':'Header';
        for(const [kind,value] of [['key',k],['value',v]]) {
            const el=element('input');el.value=value;el.autocomplete='off';el.spellcheck=false;el.placeholder=kind;el.setAttribute('aria-label',title+' '+kind);
            el.addEventListener('input',changed);box.append(el);
        }
        const del=element('button');del.textContent='×';del.setAttribute('aria-label','Remove '+title.toLowerCase()+' row');
        del.onclick=()=>{
            const neighbor=box.nextElementSibling||box.previousElementSibling;
            box.remove();changed();
            (neighbor?.querySelector('input')||$(id==='headers'?'addHeader':'addQuery')).focus();
        };box.append(del);$(id).append(box);return box;
    }
    function showResponseView(){
        $('response').textContent=original||formatted===null?responseText||'':formatted;
        $('responseView').hidden=formatted===null||formatted===responseText;
        $('responseView').textContent=original?'Show formatted JSON':'Show original text';
    }
    bind('responseView',()=>{original=!original;showResponseView();});
    bind('copyResponse',async()=>{
        if(responseText===null)return;
        const text=responseText,owner=responseSource;
        try{await navigator.clipboard.writeText(text);if(owner===responseSource)notice('Copied the original response text.');}
        catch{
            if(owner!==responseSource)return;original=true;showResponseView();
            const r=document.createRange();r.selectNodeContents($('response'));$('response').focus();
            const selection=getSelection();selection.removeAllRanges();selection.addRange(r);
            notice('Clipboard access is unavailable. The original response text is selected; use Copy.');
        }
    });
    function resetResponse(){responseText=formatted=null;original=false;$('responseView').hidden=$('copyResponse').hidden=true;responseSource=null;showSource();if(flight){flight.abort();flight=null;}$('send').disabled=false;$('cancel').hidden=true;$('status').textContent='No response yet';for(const id of ['stats','response','responseHeaders']) $(id).textContent='';}
    function open(r,folder='My requests',name='',id=null){
        resetResponse();selected=id;
        $('formFiles').value=$('formFields').value='';$('fileField').value='file';
        for(const field of ['method','url','mode','body']) $(field).value=r[field];
        for(const field of ['query','headers']) {$(field).replaceChildren();for(const [k,v] of r[field]) row(field,k,v);if(!r[field].length) row(field);}
        $('folder').value=folder;$('name').value=name;$('remove').hidden=!id;dirty=false;syncBody();renderVars();render();
    }
    function mayReplace(){return !dirty||confirm('Discard the unsaved edits in the editor?');}
    function render(){
        const target=$('library'), q=$('filter').value.toLowerCase();target.replaceChildren();
        const groups=new Map();
        for(const it of items){if(!(it.folder+' '+it.name).toLowerCase().includes(q))continue;
            if(!groups.has(it.folder))groups.set(it.folder,[]);groups.get(it.folder).push(it);}
        for(const [name,group] of groups){const h=element('h3');h.textContent=name;target.append(h);
            for(const it of group){const b=element('button');b.textContent=it.request.method+' · '+it.name;b.setAttribute('aria-current',String(P.identity(it)===selected));
                b.onclick=()=>{if(mayReplace()){open(it.request,it.folder,it.name,P.identity(it));$('url').focus();notice('Opened '+it.name+'. Review the destination before sending.');}};target.append(b);}}
        if(!groups.size)target.textContent=items.length?'No matching requests.':'No saved requests.';
    }
    function loadItems(){
        snapshot=localStorage.getItem(DATA);items=snapshot===null?[]:P.unpack(snapshot);collectionOk=true;
    }
    function saveItems(next){
        if(!collectionOk)throw Error('Cannot change the unreadable collection. The stored copy has not been changed.');
        if(localStorage.getItem(DATA)!==snapshot)throw Error('Another tab changed this collection. Reload and review before saving.');
        const data=P.pack(next);localStorage.setItem(DATA,data);snapshot=data;items=next;render();
    }
    function readEnvs(raw){const list=JSON.parse(raw||'[]'), seen=new Set();
        if(!Array.isArray(list)||list.length>32)throw Error('Invalid environment list.');
        return list.map(e=>{const name=P.label(e.name);if(seen.has(name))throw Error('Duplicate environment.');seen.add(name);return {name,base:P.baseUrl(e.base)};});}
    function saveEnvs(next){
        if(!envOk||localStorage.getItem(ENVS)!==envRaw)throw Error('Environment storage changed or is unreadable. Reload before editing.');
        const raw=JSON.stringify(next);readEnvs(raw);localStorage.setItem(ENVS,raw);envRaw=raw;envs=next;
    }
    function chooseEnv(){const e=env();$('envName').value=e?.name||'';$('base').value=e?.base||'';renderVars();}
    function renderEnvs(name=''){const s=$('env');s.replaceChildren(new Option('No environment',''));for(const e of envs)s.add(new Option(e.name,e.name));s.value=name;chooseEnv();}
    function renderVars(){
        const box=$('vars'),keys=P.variables(draft()),e=env(), sig=JSON.stringify([e?.name||'',keys]);
        if(box.dataset.key===sig)return;box.dataset.key=sig;box.replaceChildren();
        if(!keys.length)return;if(!e){box.textContent='Select an environment to fill: '+keys.join(', ');return;}
        if(!sessions.has(e.name))sessions.set(e.name,new Map());const values=sessions.get(e.name);
        for(const key of keys){const label=element('label');label.textContent=key+' · this tab';const input=element('input');input.type='password';input.autocomplete='off';input.value=values.get(key)||'';
            input.addEventListener('input',()=>{values.set(key,input.value);wireEdited();});label.append(input);box.append(label);}
    }
    bind('applyEnv',()=>{const name=P.label($('envName').value), base=P.baseUrl($('base').value),existing=envs.find(e=>e.name===name);
        if(existing&&existing.base!==base&&!confirm('Change the base URL and forget this environment’s session values?'))return;
        const previous=env(),next=envs.filter(e=>e.name!==name).concat({name,base});saveEnvs(next);
        if(previous?.name!==name||previous?.base!==base)wireEdited();
        if(existing&&existing.base!==base)sessions.delete(name);delete $('vars').dataset.key;renderEnvs(name);notice('Environment saved.');});
    bind('removeEnv',()=>{const e=env();if(!e||!confirm('Remove this environment and forget its values?'))return;
        saveEnvs(envs.filter(v=>v.name!==e.name));sessions.delete(e.name);wireEdited();renderEnvs();notice('Environment removed.');});
    $('env').onchange=()=>{wireEdited();chooseEnv();};
    function closeCurl(){ $('curlSource').value=''; $('curlError').textContent=''; $('curlImport').open=false; }
    addEventListener('pagehide',()=>{$('curlSource').value=$('formFiles').value=$('formFields').value='';$('fileField').value='file';sessions.clear();delete $('vars').dataset.key;renderVars();});
    bind('discardCurl',()=>{closeCurl();$('curlImport').querySelector('summary').focus();});
    bind('readCurl',()=>{
        let result;
        try{
            if(flight)throw Error('Cancel the in-flight request or finish it before opening this draft.');
            const reserved=new Set(items.flatMap(it=>P.variables(it.request)));for(const values of sessions.values())for(const key of values.keys())reserved.add(key);
            result=PostieCurl.parse($('curlSource').value,reserved);
        }catch(e){$('curlError').textContent=e.message;return;}
        if(!mayReplace())return;
        closeCurl();open(result.request);dirty=true;$('url').focus();
        notice(['Imported an unsaved draft. Review before sending.',...result.notes].join(' '));
    });
    bind('loadSample',()=>{
        if(flight)throw Error('Cancel the in-flight request or wait for it to finish before loading a sample.');
        if(!mayReplace())return;
        const example=new URL('examples/tea.json',location.href);
        closeCurl();open({...empty(),url:example.href});
        dirty=true;$('url').focus();
        notice('Sample loaded, not sent. Choose Send request to see the response.');
    });
    bind('new',()=>{if(mayReplace()){open(empty());$('url').focus();notice('New unsaved request.');}});
    bind('save',()=>{if(multipart()&&P.supportsBody($('method').value))throw Error('Multipart drafts cannot be saved. Switch the body format to save a request without its attachments.');const it=P.entry({folder:$('folder').value,name:$('name').value,request:P.sentFields(draft())}), key=P.identity(it);
        if(items.some(v=>P.identity(v)===key)&&key!==selected)throw Error('That name already exists. Open it to edit or choose another name.');
        const next=items.filter(v=>P.identity(v)!==selected);next.push(it);saveItems(next);selected=key;dirty=false;$('remove').hidden=false;render();notice('Saved '+it.folder+' / '+it.name+'.');});
    bind('remove',()=>{if(!selected||!confirm('Delete this saved request?'))return;saveItems(items.filter(v=>P.identity(v)!==selected));open(empty());notice('Request removed.');});
    bind('addQuery',()=>row('query').querySelector('input').focus());bind('addHeader',()=>row('headers').querySelector('input').focus());
    for(const id of ['folder','name'])$(id).addEventListener('input',()=>{dirty=true;});
    for(const id of ['url','body','formFields','fileField'])$(id).addEventListener('input',changed);
    for(const id of ['method','mode','formFiles'])$(id).addEventListener('change',changed);
    $('filter').oninput=render;
    bind('export',()=>{if(!collectionOk||localStorage.getItem(DATA)!==snapshot)throw Error('Reload before exporting this collection.');
        const a=element('a'),u=URL.createObjectURL(new Blob([P.pack(items)],{type:'application/json'}));a.href=u;a.download='postie-collections.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);notice('Exported templates only.');});
    $('import').onchange=action(async()=>{const f=$('import').files[0];$('import').value='';if(!f)return;
        if(f.size>P.exportLimit)throw Error('Collection exceeds 1 MiB.');const add=P.unpack(await f.text()), next=P.merge(items,add),count=next.length-items.length;
        if(count&&confirm('Import '+count+' new request(s)? No request will be sent.')){saveItems(next);notice('Imported '+count+' request(s).');}
        else if(!count)notice('Already present; nothing changed.');});
    function record(method,origin,status,time,reference){
        const data=JSON.parse(localStorage.getItem(HISTORY)||'[]');if(!Array.isArray(data))throw Error('Invalid history.');
        data.unshift({id:crypto.randomUUID(),method,url:origin,status,time,timestamp:new Date().toISOString(),reference});
        localStorage.setItem(HISTORY,JSON.stringify(data.slice(0,50)));
    }
    async function preview(response){
        const limit=2*1024*1024, reader=response.body?.getReader();
        if(!reader)return {bytes:new Uint8Array(),truncated:false};
        let size=0,truncated=false;const chunks=[];
        while(true){const {value,done}=await reader.read();if(done)break;
            const take=Math.min(value.length,limit-size);
            if(take){chunks.push(value.subarray(0,take));size+=take;}
            if(take<value.length){truncated=true;await reader.cancel();break;}}
        const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return {bytes,truncated};
    }
    bind('send',async()=>{
        if(flight)return;
        resetResponse();const r=P.sentFields(draft()),e=env();let w;
        try{
            w=P.wire(r,e?.base,sessions.get(e?.name));
            if(multipart()&&P.supportsBody(r.method)){
                if(w.options.headers.has('Content-Type'))throw Error('Remove the Content-Type header for multipart. The browser adds the boundary.');
                w.options.body=P.multipartBody($('formFields').value,$('fileField').value,$('formFiles').files);
            }
        }catch(err){$('status').textContent='Not sent';notice(err.message);if(P.variables(r).length)$('environment').open=true;return;}
        const controller=new AbortController();flight=controller;$('send').disabled=true;$('cancel').hidden=false;
        const ref=!(multipart()&&P.supportsBody(r.method))&&selected&&items.some(i=>P.identity(i)===selected&&JSON.stringify(P.sentFields(i.request))===JSON.stringify(P.request(r)))?selected:null;
        responseSource={summary:r.method+' · '+new URL(w.url).origin,edited:false};showSource();
        notice('');$('status').textContent='Sending…';const start=performance.now();
        try{
            const res=await fetch(w.url,{...w.options,signal:controller.signal});const {bytes,truncated}=await preview(res);if(flight!==controller)return;
            const elapsed=Math.round(performance.now()-start)+' ms', raw=new TextDecoder().decode(bytes);
            $('status').textContent=res.status+' '+res.statusText;$('stats').textContent=elapsed+' · '+bytes.byteLength+(truncated?' bytes shown · preview truncated':' bytes');
            responseText=raw;formatted=P.formattedJson(raw,truncated);original=false;showResponseView();$('copyResponse').hidden=!raw||truncated;
            $('responseHeaders').textContent=[...res.headers].map(([k,v])=>k+': '+v).join('\n');
            try{record(r.method,new URL(w.url).origin,res.status,elapsed,ref);}catch{notice('Response received. History could not be saved.');}
        }catch{if(flight===controller){$('status').textContent=controller.signal.aborted?'Cancelled':'Request failed';
            notice(controller.signal.aborted?'Cancelled in this tab. The server may already have received the request.':'No readable response. Check the URL, connection, browser CORS policy and redirects.');}}
        finally{if(flight===controller){flight=null;$('send').disabled=false;$('cancel').hidden=true;}}
    });
    bind('cancel',()=>flight?.abort());
    let warnings=[];
    try{loadItems();}catch{warnings.push('Saved requests are unavailable. Nothing was overwritten.');}
    try{envRaw=localStorage.getItem(ENVS);envs=readEnvs(envRaw);envOk=true;}catch{warnings.push('Environment storage is unavailable.');}
    renderEnvs();open(empty());
    try{
        const pending=sessionStorage.getItem('postie.open.1');if(pending){sessionStorage.removeItem('postie.open.1');
            const p=JSON.parse(pending), it=items.find(i=>P.identity(i)===p.reference);
            if(it)open(it.request,it.folder,it.name,P.identity(it));else if(p.request)open(P.request(p.request));else warnings.push('This saved request no longer exists.');}
        else {
            const old=localStorage.getItem('currentState')||localStorage.getItem('postieState')||localStorage.getItem('postie:currentState')||localStorage.getItem('postie:postieState');if(old){
                const recover=element('button');recover.textContent='Recover previous draft';recover.onclick=action(()=>{
                    if(!mayReplace())return;const d=JSON.parse(old);open(P.request({method:d.method,url:d.url,query:Object.entries(d.queryParams||{}),headers:Object.entries(d.headers||{}),body:d.body||'',mode:'json'}));
                    dirty=true;notice('Previous draft opened in memory. Review before saving or sending.');});$('library').after(recover);}
        }
    }catch{warnings.push('Previous draft could not be opened.');}
    notice(warnings.join(' '));
    addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
})();
