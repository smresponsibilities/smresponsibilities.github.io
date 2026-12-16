// Public, non-mutating deep links from the GitHub profile.
// Physical IDs come from the selected device descriptor; never accept arbitrary actions.
export const genericActions = Object.freeze(['up','down','left','right','confirm','back','menu','power','page',...Array.from({length:5},(_,i)=>'section-'+i)]);
export function profileEntry(params, device, initial, reduce) {
  const state = initial();
  if (params.get('open') === '0') return {state, action:null, label:'Ready'};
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
