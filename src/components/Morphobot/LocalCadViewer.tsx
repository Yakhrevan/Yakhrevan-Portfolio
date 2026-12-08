import {disposeOwnedScene} from '../EngineeringStudio/disposeOwnedScene';
import { ScrollFriendlyViewport, ScrollFriendlyOrbit } from '../ScrollFriendlyViewport';
import {useEffect,useRef,useState} from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Object3D } from 'three';
import { Safe3D } from '../SafeEnv';
type Manifest={nodes?:{name?:string}[];buffers?:{uri?:string}[];images?:{uri?:string}[]};
function inspectGlb(bytes:ArrayBuffer){
 const view=new DataView(bytes);
 if(bytes.byteLength<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength)throw Error('Expected a complete GLB 2.0 file');
 const jsonSize=view.getUint32(12,true);
 if(view.getUint32(16,true)!==0x4e4f534a||jsonSize>bytes.byteLength-20)throw Error('Invalid GLB JSON chunk');
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,jsonSize))) as Manifest;
 if([...(json.buffers??[]),...(json.images??[])].some(x=>x.uri&&!x.uri.startsWith('data:')))throw Error('Only self-contained GLB assets are accepted; external references are not loaded.');
 return json.nodes?.map(n=>n.name??'(unnamed)')??[];
}
export function LocalCadViewer(){
 const [model,setModel]=useState<Object3D|null>(null),[names,setNames]=useState<string[]>([]),[message,setMessage]=useState('No local file selected'),[version,setVersion]=useState(0);
 const generation=useRef(0);
 useEffect(()=>()=>{generation.current++;},[]);
 useEffect(()=>()=>{if(model)disposeOwnedScene(model);},[model]);
 function clear(){generation.current++;setModel(null);setNames([]);setMessage('Local model released');}
 async function load(file:File|undefined){
  if(!file)return;
  const ticket=++generation.current;
  if(file.size>40*1024*1024){setMessage('Use a GLB smaller than 40 MiB');return;}
  try{setMessage('Inspecting local file…');const bytes=await file.arrayBuffer();const list=inspectGlb(bytes);const loader=new GLTFLoader();const gltf=await loader.parseAsync(bytes,'');if(ticket!==generation.current){disposeOwnedScene(gltf.scene);return;}setModel(gltf.scene);setNames(list);setVersion(v=>v+1);setMessage('Loaded local GLB · '+list.length+' nodes');}catch(e){if(ticket===generation.current)setMessage(e instanceof Error?e.message:'Unable to load GLB');}
 }
 return <details className="mt-4 rounded-xl border border-slate-700 p-4"><summary className="cursor-pointer font-bold">Inspect your exported original CAD (local GLB)</summary><p className="mt-2 text-sm text-slate-300">This viewer is separate from the procedural mission model. Select a self-contained, uncompressed GLB exported from the original assembly. It stays in this browser; it is not uploaded or committed. Imported parts are not automatically articulated.</p><label className="mt-3 block text-sm">Local GLB file<input type="file" accept=".glb,model/gltf-binary" className="mt-2 block w-full text-xs" onChange={e=>void load(e.target.files?.[0])}/></label><p role="status" className="mt-2 text-xs text-sky-300">{message}</p>{model&&<><button type="button" className="mt-2 rounded border border-slate-600 px-3 py-2 text-xs" onClick={clear}>Release local CAD</button><div className="mt-3 h-80 overflow-hidden rounded bg-slate-900"><ScrollFriendlyViewport><Safe3D fallback={<p className="p-4">WebGL unavailable.</p>}><Canvas key={version} camera={{position:[4,3,4]}} frameloop="demand"><ambientLight intensity={1.5}/><directionalLight position={[3,5,4]} intensity={2}/><Bounds fit clip observe margin={1.3}><primitive object={model}/></Bounds><ScrollFriendlyOrbit makeDefault/></Canvas></Safe3D></ScrollFriendlyViewport></div><p className="mt-2 text-xs">Assembly nodes:</p><div className="max-h-32 overflow-auto font-mono text-xs">{names.map((n,i)=><div key={i}>{n}</div>)}</div></>}</details>;
}
