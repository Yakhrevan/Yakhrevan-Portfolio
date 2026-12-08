import type {BufferGeometry,Material,Object3D,Texture} from 'three';

/** Exclusively owned GLTFLoader scenes only. Never call on useGLTF's shared cache. */
export function disposeOwnedScene(root:Object3D){
 const geometries=new Set<BufferGeometry>(),materials=new Set<Material>(),textures=new Set<Texture>();
 root.traverse(node=>{
  const mesh=node as Object3D&{geometry?:BufferGeometry;material?:Material|Material[]};
  if(mesh.geometry)geometries.add(mesh.geometry);
  if(mesh.material)for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material])materials.add(material);
 });
 for(const material of materials){
  for(const value of Object.values(material))if(value&&typeof value==='object'&&value.isTexture===true)textures.add(value as Texture);
 }
 const bitmaps=new Set<ImageBitmap>();
 for(const texture of textures){
  const image=texture.source?.data;
  if(typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap)bitmaps.add(image);
  texture.dispose();
 }
 for(const bitmap of bitmaps)bitmap.close();
 for(const material of materials)material.dispose();
 for(const geometry of geometries)geometry.dispose();
 return {geometries:geometries.size,materials:materials.size,textures:textures.size};
}
