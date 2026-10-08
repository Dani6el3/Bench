import { getOwner,getState,updateState } from './store';
import { localDay } from './streak';
export function completeLearning(activity:string){
 if(getOwner()==='guest')return;
 const day=localDay();
 updateState({engagement:{...getState().engagement,[`learning:${day}:${activity}`]:{type:'learning',day,activity}}});
}
