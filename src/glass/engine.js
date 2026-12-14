import {GlassSurface} from './surface.js';
/** Independent multi-surface optical renderer; scene is an explicit Canvas2D source. */
export class LiquidGlassEngine {
 constructor(scene){this.scene=scene;this.surfaces=new Map();}
 attach(element,options={}){if(this.surfaces.has(element))return this.surfaces.get(element);const s=new GlassSurface(element,this.scene,options);this.surfaces.set(element,s);return s;}
 detach(element){this.surfaces.get(element)?.dispose();this.surfaces.delete(element);}
 render(dt,reduced=false){for(const surface of this.surfaces.values())surface.render(dt,reduced);}
 dispose(){for(const element of this.surfaces.keys())this.detach(element);}
}
