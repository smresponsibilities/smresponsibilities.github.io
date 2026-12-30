'use strict';
(() => {
    const $=id=>document.getElementById(id), node=(tag,value)=>{const e=document.createElement(tag);e.textContent=value||'';return e;};
    const keys=['requestHistory','postie:requestHistory'], tell=s=>{$('feedback').textContent=s;};
    const read=key=>{const a=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(a))throw Error('Unreadable history.');return a;};
    const safe=fn=>()=>{try{fn();}catch{tell('Could not read or change History. No request was sent.');}};
    const button=(box,name,fn)=>{const b=node('button',name);b.onclick=safe(fn);box.append(b);};
    function render(){
        const all=keys.flatMap(key=>{try{return read(key).map((item,index)=>({key,item,index}));}catch{tell('Some history could not be read; its stored data was not changed.');return [];}}), term=$('search').value.toLowerCase(), list=$('list');list.replaceChildren();
        for(const {key,index,item} of all){
            if(!item||typeof item!=='object'||!(item.method+' '+item.url+' '+item.status).toLowerCase().includes(term))continue;
            const card=node('section');card.className='result';card.append(node('h3',item.method+' · '+item.url),node('p',item.status+' · '+item.time+' · '+new Date(item.timestamp).toLocaleString()));
            const actions=node('div');actions.className='tools';card.append(actions);
            if(item.reference || (!item.id && typeof item.url==='string'))button(actions,item.reference?'Open saved template':'Open previous request',()=>{
                const next=item.reference?{reference:item.reference}:{request:{method:item.method,url:item.url,query:[],headers:Object.entries(item.headers||{}),body:item.requestBody||'',mode:'json'}};
                sessionStorage.setItem('postie.open.1',JSON.stringify(next));location.href='index.html';
            });
            if('responseBody' in item||'requestBody' in item){const details=node('details');details.append(node('summary','Previous request & response'),node('pre',item.requestBody),node('pre',item.responseBody));card.append(details);}
            button(actions,'Delete',()=>{const latest=read(key);if(JSON.stringify(latest[index])!==JSON.stringify(item)){render();tell('History changed. Review before deleting.');return;}
                latest.splice(index,1);localStorage.setItem(key,JSON.stringify(latest));render();});
            list.append(card);
        }
        if(!list.children.length)list.textContent=all.length?'No matches.':'No history yet.';
    }
    $('search').oninput=safe(render);$('clear').onclick=safe(()=>{if(confirm('Clear all local request history, including any old response bodies?')){for(const key of keys)localStorage.removeItem(key);render();tell('History cleared.');}});
    safe(render)();
})();
