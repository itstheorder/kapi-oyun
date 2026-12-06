import Avatar from "./Avatar";
import { CAST } from "../game/cast";
import { makeRng } from "../game/rng";
import { randomLook } from "../game/people";

// Görsel kontrol için: adres sonuna #galeri yazınca açılır
export default function Gallery() {
  const r = makeRng(99);
  const rand = Array.from({ length: 24 }, (_, i) => randomLook(r, i % 2 ? "k" : "e", r.int(19, 60)));
  const sq = Array.from({ length: 4 }, (_, i) => ({ ...randomLook(r, "e", 35), head: 3, facial: i % 2 ? ("sakal" as const) : ("kirli" as const) }));
  return (
    <div className="gallery">
      <h3>Kadro</h3>
      <div className="g-grid">
        {Object.entries(CAST).map(([k, l]) => (
          <figure key={k}><Avatar look={l} /><figcaption>{k}</figcaption></figure>
        ))}
      </div>
      <h3>Kare kafa sakal</h3>
      <div className="g-grid">{sq.map((l, i) => <figure key={i}><Avatar look={l} /></figure>)}</div>
      <h3>Rastgele (tek erkek, çift kadın)</h3>
      <div className="g-grid">{rand.map((l, i) => <figure key={i}><Avatar look={l} /><figcaption>{l.gender === "k" ? "K" : "E"}</figcaption></figure>)}</div>
    </div>
  );
}
