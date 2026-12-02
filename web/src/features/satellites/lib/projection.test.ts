import {describe,it,expect} from "vitest";
import {project,PLOT} from "./projection";
describe("equirectangular coordinate plot",()=>{
 it("places the prime meridian and equator at the center",()=>expect(project(0,0)).toEqual({x:364,y:174}));
 it("maps longitude and latitude boundaries",()=>{expect(project(90,-180)).toEqual({x:PLOT.left,y:PLOT.top});expect(project(-90,180)).toEqual({x:PLOT.left+PLOT.innerWidth,y:PLOT.top+PLOT.innerHeight})});
 it("rejects invalid inputs",()=>{expect(()=>project(NaN,0)).toThrow();expect(()=>project(91,0)).toThrow();expect(()=>project(0,181)).toThrow()});
});
