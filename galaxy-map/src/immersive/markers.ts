import type { Point } from "../hex-grid";
import type { Chart } from "./chart";

export type Hit = Point & { id: string; radius: number };

function glyph(ctx: CanvasRenderingContext2D, style: string, r: number) {
  ctx.beginPath();
  if (style === "station" || style === "artificial") ctx.rect(-r*.76, -r*.76, r*1.52, r*1.52);
  else if (style === "diamond" || style === "star") {
    const n = style === "star" ? 8 : 4;
    for (let i=0; i<n; i++) {
      const a = i * Math.PI * 2 / n, d = n === 8 && i%2 ? r*.38 : r;
      ctx.lineTo(Math.cos(a)*d, Math.sin(a)*d);
    }
    ctx.closePath();
  } else ctx.arc(0,0,r*.78,0,Math.PI*2);
  ctx.stroke();
  if (style === "ringed" || style === "gas-giant" || style === "black-hole") {
    ctx.beginPath();
    ctx.ellipse(0,0,r*1.24,r*.34,-.32,0,Math.PI*2);
    ctx.stroke();
  }
  if (!["black-hole","void"].includes(style)) {
    ctx.beginPath();
    ctx.arc(0,0,r*.26,0,Math.PI*2);
    ctx.fill();
  }
}

const MINIATURE_SIZE = 33;

/** Draws the ship's art with its nose along the heading, where 0 points up. */
export function paintMiniature(ctx: CanvasRenderingContext2D, image: any, x: number, y: number, heading: number) {
  const scale = MINIATURE_SIZE / Math.max(image.width, image.height, 1);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(heading);
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#58d8ff";
  ctx.drawImage(image,-image.width*scale/2,-image.height*scale/2,image.width*scale,image.height*scale);
  ctx.restore();
}

export function paintMarkers(ctx: CanvasRenderingContext2D, data: Chart, positions: Map<string,Point>,
  project: (point: Point) => Point & { z: number; pixels:number }, selected: string, labels: boolean,
  texture: (path: string) => any, sizes: Map<string,number>, accent: string, hologram: boolean) {
  const hits: Hit[] = [];
  const occupied = new Map<number,{x:number;y:number;half:number}[]>();
  const dense = data.markers.length > 150;
  const {clientWidth:w,clientHeight:h} = ctx.canvas;
  const visible = data.markers.flatMap(m => {
    const p = project(positions.get(m.id)!);
    const radius = Math.max(9, sizes.get(m.id) ?? 16 * (m.obscured ? 1 : m.scale3d));
    if (p.z < -1 || p.z > 1 || p.x < -radius || p.y < -radius || p.x > w+radius || p.y > h+radius) return [];
    return [{m, ...p, radius}];
  }).sort((a,b) => b.z - a.z);
  // Cut holes in the guide layer before drawing any marker glyphs.
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  for (const {m,x,y,radius} of visible) if (sizes.has(m.id)) {
    ctx.moveTo(x + radius*.92,y);
    ctx.arc(x,y,radius*.92,0,Math.PI*2);
  }
  ctx.fill();
  ctx.restore();
  ctx.font = "600 13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  const names: {priority:number; draw:()=>void}[] = [];
  for (const {m,x,y,pixels,radius} of visible) {
    hits.push({x,y,id:m.id,radius:radius+5});
    const current = m.id === data.current, active = selected === m.id;
    const color = hologram ? accent : m.factionColor || accent;
    ctx.save();
    ctx.translate(x,y);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 1.7;
    ctx.shadowColor = color;
    // Blurring hundreds of individual glyphs dominates dense chart redraws.
    if (!dense || current || active) ctx.shadowBlur = 8;
    if (sizes.has(m.id) && m.displayMarkerImage && !m.obscured) {
      const badge = texture(m.displayMarkerImage)?.image;
      if (badge) ctx.drawImage(badge,radius*.65,-radius-6,18,18);
    }
    if (!sizes.has(m.id)) {
      const image = texture(m.displayMarkerImage)?.image;
      if (image) ctx.drawImage(image,-radius,-radius,2*radius,2*radius);
      else glyph(ctx, m.obscured ? "diamond" : m.iconStyle, radius);
    }
    if (current) {
      ctx.strokeStyle = "#62ffb6";
      ctx.beginPath();
      ctx.arc(0,0,radius+4,0,Math.PI*2);
      ctx.stroke();
    }
    const edge = radius + 10;
    if (active) {
      ctx.strokeStyle = ctx.shadowColor = "#ffd166";
      const n = Math.min(20,edge*.48);
      ctx.beginPath();
      for (const i of [-1,1]) for (const j of [-1,1]) {
        ctx.moveTo(i*edge,j*(edge-n));
        ctx.lineTo(i*edge,j*edge);
        ctx.lineTo(i*(edge-n),j*edge);
      }
      ctx.stroke();
    }
    ctx.restore();
    const priority = active ? 2 : current ? 1 : 0;
    if (!priority && (!labels || pixels < 1.15)) continue;
    names.push({priority,draw:()=>{
      const name = (current ? "◆ " : "") + m.displayName;
      const half = Math.min(85,ctx.measureText(name).width/2)+7;
      const left = Math.max(half+3,Math.min(w-half-3,x));
      const options = [y+edge+14,y-edge-14];
      const fits = (cy:number) => {
        if (cy<=12 || cy>=h-12) return false;
        const row = Math.floor(cy/23);
        for (let i=row-1;i<=row+1;i++) {
          if (occupied.get(i)?.some(b=>Math.abs(b.x-left)<half+b.half+4 && Math.abs(b.y-cy)<23)) return false;
        }
        return true;
      };
      let cy = options.find(fits);
      if (cy===undefined && !priority) return;
      cy ??= Math.max(14,Math.min(h-14,options[0]));
      const row = Math.floor(cy/23);
      if (!occupied.has(row)) occupied.set(row,[]);
      occupied.get(row)!.push({x:left,y:cy,half});
      ctx.save();
      ctx.globalAlpha = priority ? 1 : Math.min(1,.38+pixels*.23);
      ctx.fillStyle="#030c17cf";
      ctx.beginPath();
      ctx.roundRect(left-half,cy-10,half*2,20,4);
      ctx.fill();
      ctx.fillStyle = active ? "#ffd166" : current ? "#62ffb6" : "#e7faff";
      ctx.fillText(name,left,cy+4,170);
      ctx.restore();
    }});
  }
  names.sort((a,b)=>b.priority-a.priority).forEach(item=>item.draw());
  return hits.reverse();
}
