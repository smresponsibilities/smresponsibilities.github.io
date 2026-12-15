// Never use the deployed Worker from local browser tests or the offline bundle.
export function isolateGemBluffHtml(html,endpoint=''){
 if(endpoint!==''&&endpoint!=='wss://test.example')throw Error('Only offline or test endpoint allowed');
 const marker=/<meta\s+name="gem-bluff-worker"\s+content="[^"]*"\s*\/?>/g;
 if([...html.matchAll(marker)].length!==1)throw Error('Expected exactly one Gem Bluff Worker marker');
 return html.replace(marker,'<meta name="gem-bluff-worker" content="'+endpoint+'">')
  .replace(/<link\b[^>]*>/gi,tag=>/\brel="preconnect"/i.test(tag)&&/\bhref="https:\/\/gem-bluff-rooms\.[^"]+"/i.test(tag)?'':tag);
}
