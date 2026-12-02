export const PLOT={width:720,height:360,left:44,top:24,innerWidth:640,innerHeight:300};
export function project(latitude:number,longitude:number){
 if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)throw Error("Invalid geographic coordinates");
 return {x:PLOT.left+(longitude+180)/360*PLOT.innerWidth,y:PLOT.top+(90-latitude)/180*PLOT.innerHeight};
}
