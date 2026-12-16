import type { SpatialPoint } from "./projection";
import { hexKey, type Point } from "../hex-grid";
import { formatEstimate, quoteTravel, routeConnects, travelScope, type Course } from "../travel-calculator";
import { type Navigation } from "../navigation-model";
import { TRAVEL_ANIMATION_MS } from "../galaxy-model";
import { button,line,select } from "./ui";
import type { Chart } from "./chart";

export function navigation(deps:any, invalidate:()=>void) {
  let course: Course = {};
  let preview: Point[] = [];
  function reset() {
    course={};
    preview=[];
  }
  function show(panel:HTMLElement,data:Chart,destination:string) {
    preview=[];
    const {map,systemId}=data;
    const scope=travelScope(map,systemId,destination,map.playerMode);
    if (!scope) return reset();
    const {owner,from,to}=scope;
    const nav:Navigation=owner.navigation;
    const choices = data.routes.filter(route => routeConnects(route,from.id,to.id))
      .map(route => [route.id, route.type+" · "+route.fromName+" → "+route.toName]);
    if (!choices.length) { line(panel,"No saved route."); return reset(); }
    if (!choices.some(([id])=>id===course.routeId)) course.routeId=choices[0][0];
    const section=document.createElement("section");
    panel.append(section);
    function update() {
      section.replaceChildren();
      if (choices.length > 1) select(section,"Route",choices,course.routeId!,id=>{
        course.routeId=id;
        update();
      });
      const quote=quoteTravel(owner,from,to,course,scope);
      preview=quote?.points ?? [];
      invalidate();
      if (!quote) { line(section,"Check the selected ship and look for blocked sectors."); return; }
      line(section,formatEstimate(quote));
      if (systemId && quote.hex) line(section,"Estimates use saved orbit positions.");
      if (map.playerMode && quote.hex) line(section,"Estimate uses known sectors.");
      for (const key of new Set(quote.path.slice(1).map(hexKey))) {
        const s=nav.sectors[key];
        if (!s) continue;
        const effects=[s.name,s.description,s.fuelMultiplier!==1 && "fuel ×"+s.fuelMultiplier,
          s.timeMultiplier!==1 && "time ×"+s.timeMultiplier,s.extraFuel && "+"+s.extraFuel+" fuel",
          s.extraHours && "+"+s.extraHours+" h",s.encounterChance && s.encounterChance+"% encounter"].filter(Boolean);
        if (effects.length) line(section,effects.join(" · "));
      }
      button(section,map.playerMode ? "Request travel" : "Travel",()=>{
        const request=structuredClone(course);
        if (!map.playerMode) deps.initiateGMTravel(map.id,systemId,destination,request);
        else if (systemId) deps.requestTravelToObject(map.id,systemId,destination,request);
        else deps.requestTravelToSystem(map.id,destination,request);
      });
    }
    update();
  }
  return {show,reset,get preview(){return preview;}};
}

export function shipPath(points:SpatialPoint[],aspect:number,start:number) {
  const lengths=[0];
  for (let i=1;i<points.length;i++) lengths.push(lengths[i-1]+Math.hypot(
    (points[i].x-points[i-1].x)*aspect,points[i].y-points[i-1].y));
  return (time:number)=>{
    const t=(time-start)/TRAVEL_ANIMATION_MS;
    if (t>=1) return null;
    const total=lengths.at(-1)!;
    if (!total && points[0].elevation!=null && points.at(-1)!.elevation!=null) {
      const startHeight=points[0].elevation;
      return {...points[0],elevation:startHeight+Math.max(0,t)*(points.at(-1)!.elevation!-startHeight)};
    }
    const d=Math.max(0,t)*total;
    const i=lengths.findIndex(n=>n>d);
    if (i<1) return points[0];
    const f=(d-lengths[i-1])/(lengths[i]-lengths[i-1]);
    const a=points[i-1].elevation, b=points[i].elevation;
    return {...(a!=null && b!=null ? {elevation:a+(b-a)*f} : {}),x:points[i-1].x+(points[i].x-points[i-1].x)*f,y:points[i-1].y+(points[i].y-points[i-1].y)*f};
  };
}
