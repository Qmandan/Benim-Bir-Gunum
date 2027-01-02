// Detail LOD only affects explicitly authored cosmetic layers. Essential geometry
// (ground, collision, building shell, windows, balcony slabs) never uses this flag.
export const detailRange=quality=>quality==='low'?32:quality==='high'?58:44;
export const DETAIL_HYSTERESIS=8;
export function detailVisible(distance,quality='auto',wasVisible=false){return distance<=detailRange(quality)+(wasVisible?DETAIL_HYSTERESIS:0)}
