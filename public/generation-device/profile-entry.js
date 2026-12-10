// Public, non-mutating deep links from the GitHub profile.
// Physical IDs come from the selected device descriptor; never accept arbitrary actions.
export const genericActions = Object.freeze(['up','down','left','right','confirm','back','menu','power','page',...Array.from({length:5},(_,i)=>'section-'+i)]);
export function selectionLink(device,state,sections,reader=false){
  const q=new URLSearchParams({pokedexgen:device.id,open:'1'});
  if(device.generation==='IV-r')q.set('dexRemake','1');
  if(reader)q.set('dexReader','1');
  if(state.mode!=='menu'){
    const section=sections[state.section];
    q.set('dexSection',section.name);
    if(state.mode==='detail'){
      q.set('dexItem',section.items[state.item].name);
      q.set('dexPage',String(state.page));
    }
  }
  return '/generation-device/?'+q.toString();
}
export function profileEntry(params, device, initial, reduce, sections=[]) {
  const state = initial();
  if (params.get('open') === '0') return {state, action:null, label:'Ready'};
  if(!params.has('dexControl')&&!params.has('dexAction')&&params.has('dexSection')){
    const section=sections.findIndex(s=>s.name===params.get('dexSection'));
    if(section>=0){
      const name=params.get('dexItem');
      const item=name===null?0:sections[section].items.findIndex(i=>i.name===name);
      const page=params.get('dexPage');
      if(item>=0&&(page===null||page==='0'||page==='1')&&(name!==null||page===null)){
        return {state:{...state,section,item,mode:name===null?'list':'detail',page:page==='1'?1:0},action:null,label:'Direct entry'};
      }
    }
    return {state,action:null,label:'Ready'};
  }
  const controlId = params.get('dexControl');
  const control = controlId ? device.controls.find(c => c.id === controlId) : null;
  const action = controlId ? control?.action : params.get('dexAction');
  if (!genericActions.includes(action)) return {state, action:null, label:'Ready'};
  // A link demonstrates the selected control in a useful initial context.
  // Subsequent presses are handled by the existing native renderer.
  const context = ['left','right','page','back'].includes(action)
    ? {...state,section:1,mode:'detail'}
    : ['up','down','confirm','menu'].includes(action)
      ? {...state,section:1,mode:'list'} : state;
  return {state:reduce(context,action),action,label:control?.label || action};
}
