import worker,{GemBluffRoom} from '../server/gem-bluff/worker.mjs';
export {GemBluffRoom};
// Only edge rate-limit binding is stubbed. Production routing, WebSockets and SQLite DO storage are real workerd.
export default {fetch(request,env){return worker.fetch(request,{...env,ROOM_CONNECT_LIMIT:{limit:async()=>({success:true})}})}};
