import { playMapSound } from "../navigation-sounds";
import type { SpatialPoint } from "./projection";
import { hexKey, type Point } from "../hex-grid";
import { formatEstimate, quoteTravel, routeConnects, travelScope, type Course } from "../travel-calculator";
import { type Navigation } from "../navigation-model";
import { TRAVEL_ANIMATION_MS } from "../galaxy-model";
import { fuelStatus, getTravelShip } from "../holodock-integration";
import { button,line,select,updateSelect } from "./ui";
import type { Chart } from "./chart";

export function navigation(deps:any, panel:HTMLElement, invalidate:()=>void) {
  const section = document.createElement("section");
  panel.append(section);
  let course: Course = {};
  let preview: Point[] = [];
  let chart: Chart | null = null, selected = "", report = "";
  const picker = select(section,"Route",[],"",id=>{
    course.routeId=id;
    if (chart) show(chart, selected, true);
  });
  const details = line(section,"","div");
  const actions = [
    button(section,"Travel",()=>request()),
    button(section,"Request travel",()=>request())
  ];
  section.hidden = true;
  function request() {
    if (!chart || !course.routeId || !preview.length) return;
    const {map,systemId} = chart;
    const request = structuredClone(course);
    if (!map.playerMode) deps.initiateGMTravel(map.id,systemId,selected,request);
    else if (systemId) deps.requestTravelToObject(map.id,systemId,selected,request);
    else deps.requestTravelToSystem(map.id,selected,request);
  }
  function reset() {
    course={};
    preview=[];
    chart = null;
    section.hidden = true;
  }
  function show(data:Chart, destination:string, plotRoute = false) {
    preview=[];
    const {map,systemId}=data;
    const scope=travelScope(map,systemId,destination,map.playerMode);
    if (!scope) return reset();
    const {owner,from,to}=scope;
    const nav:Navigation=owner.navigation;
    const choices = data.routes.filter(route => routeConnects(route,from.id,to.id))
      .map(route => [route.id, route.type+" · "+route.fromName+" → "+route.toName]);
    chart = data;
    selected = destination;
    if (!choices.some(([id])=>id===course.routeId)) course.routeId=choices[0]?.[0];
    section.hidden = false;
    picker.hidden = choices.length <= 1;
    updateSelect(picker,choices,course.routeId ?? "");
    let unavailable = "Travel is unavailable for this course.";
    const quote = course.routeId && quoteTravel(owner,from,to,course,{
      ...scope, onUnavailable: message => { unavailable = message; }
    });
    const messages: string[] = [];
    if (!choices.length) messages.push("No saved route.");
    else if (!quote) messages.push(unavailable);
    else {
      preview=quote.points;
      if (plotRoute) playMapSound("plotRoute");
      messages.push(formatEstimate(quote));
      const fuel=fuelStatus(getTravelShip(),quote);
      if (fuel) messages.push(fuel);
      if (systemId && quote.hex) messages.push("Estimates use saved orbit positions.");
      if (map.playerMode && quote.hex) messages.push("Estimate uses known sectors.");
      for (const key of new Set(quote.path.slice(1).map(hexKey))) {
        const s=nav.sectors[key];
        if (!s) continue;
        const effects=[s.name,s.description,s.fuelMultiplier!==1 && "fuel ×"+s.fuelMultiplier,
          s.timeMultiplier!==1 && "time ×"+s.timeMultiplier,s.extraFuel && "+"+s.extraFuel+" fuel",
          s.extraHours && "+"+s.extraHours+" h",s.encounterChance && s.encounterChance+"% encounter"].filter(Boolean);
        if (effects.length) messages.push(effects.join(" · "));
      }
    }
    const text = JSON.stringify(messages);
    if (report !== text) {
      report = text;
      details.replaceChildren();
      for (const message of messages) line(details,message);
    }
    actions[0].hidden = !quote || map.playerMode;
    actions[1].hidden = !quote || !map.playerMode;
    invalidate();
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
