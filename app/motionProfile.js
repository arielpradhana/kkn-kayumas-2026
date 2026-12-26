// Query after hydration. Narrow screens and touch-first tablets use the lighter compositor path.
export const mobileQuery = '(max-width:760px), (pointer:coarse) and (max-width:1100px)'
export function motionProfile(){
  const mobile=matchMedia(mobileQuery).matches
  const modest=mobile && (navigator.connection?.saveData ||
    (navigator.deviceMemory || 8)<=4 || (navigator.hardwareConcurrency || 8)<=4)
  return {mobile,modest,interval:mobile?1000/(modest?24:30):0}
}
