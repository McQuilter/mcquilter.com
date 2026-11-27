// Share links for a quilt, shared by the simulator and the gallery.
// Same base64url format the simulator uses; old escape()-based links
// still decode in the simulator.
import { QuiltDoc } from "./quilts";

export function encodeShare(q: QuiltDoc): string {
  const bytes = new TextEncoder().encode(JSON.stringify(q));
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
