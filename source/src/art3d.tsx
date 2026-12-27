import type { ReactNode } from "react";
import { ActionFx } from "./petart_extra";
import { PoopSvg } from "./petart";

declare global {
  interface Window {
    HSK_ART_BASE?: string;
  }
}

export function artUrl(rel: string): string {
  const base = (typeof window !== "undefined" && window.HSK_ART_BASE) || "./assets3d/";
  return base + rel;
}

type AccMeta = { slot: "hat" | "headphones" | "glasses" | "forehead" | "clip" | "neck" | "wings"; scale: number; dx: number; dy: number };

export const ACC_META: Record<string, AccMeta> = {
  angel_wings: { slot: "wings", scale: 0.62, dx: 0, dy: 22 },
  beret: { slot: "hat", scale: 0.36, dx: 0, dy: 14 },
  bow: { slot: "clip", scale: 0.20, dx: 52, dy: 8 },
  bunny_carrot: { slot: "clip", scale: 0.19, dx: 52, dy: 6 },
  bunny_earbow: { slot: "clip", scale: 0.20, dx: 50, dy: 4 },
  bunny_pearl: { slot: "neck", scale: 0.22, dx: 0, dy: 10 },
  bunnyears: { slot: "hat", scale: 0.38, dx: 0, dy: -4 },
  cat_headphones: { slot: "headphones", scale: 0.39, dx: 0, dy: -14 },
  cherry_clip: { slot: "clip", scale: 0.18, dx: 54, dy: 10 },
  crown: { slot: "hat", scale: 0.28, dx: 0, dy: 4 },
  crystal_crown: { slot: "hat", scale: 0.28, dx: 0, dy: 6 },
  d_bunny_hood: { slot: "hat", scale: 0.44, dx: 0, dy: 28 },
  d_butterfly_pin: { slot: "clip", scale: 0.19, dx: 54, dy: 6 },
  d_star_glasses: { slot: "glasses", scale: 0.34, dx: 0, dy: 0 },
  dragon_gem: { slot: "forehead", scale: 0.11, dx: 0, dy: 0 },
  dragon_halo: { slot: "hat", scale: 0.30, dx: 0, dy: -12 },
  dragon_hornflow: { slot: "clip", scale: 0.20, dx: 48, dy: 4 },
  glasses: { slot: "glasses", scale: 0.33, dx: 0, dy: 0 },
  hairpin: { slot: "clip", scale: 0.19, dx: 54, dy: 10 },
  heartglasses: { slot: "glasses", scale: 0.33, dx: 0, dy: 0 },
  kitten_bell: { slot: "neck", scale: 0.16, dx: 0, dy: 14 },
  kitten_fish: { slot: "clip", scale: 0.19, dx: 54, dy: 10 },
  kitten_yarn: { slot: "clip", scale: 0.18, dx: 54, dy: 12 },
  lotus_pin: { slot: "clip", scale: 0.20, dx: 52, dy: 8 },
  moon_tiara: { slot: "hat", scale: 0.34, dx: 0, dy: 16 },
  nonla: { slot: "hat", scale: 0.46, dx: 0, dy: 18 },
  ny_crown_gold: { slot: "hat", scale: 0.30, dx: 0, dy: 6 },
  ny_hairpin: { slot: "clip", scale: 0.20, dx: 52, dy: 8 },
  panda_bamboo: { slot: "clip", scale: 0.20, dx: 52, dy: 4 },
  panda_beret: { slot: "hat", scale: 0.36, dx: 0, dy: 14 },
  panda_leaf: { slot: "clip", scale: 0.18, dx: 42, dy: -6 },
  pearl_beret: { slot: "hat", scale: 0.36, dx: 0, dy: 12 },
  puppy_bell: { slot: "neck", scale: 0.17, dx: 0, dy: 14 },
  puppy_bone: { slot: "clip", scale: 0.19, dx: 52, dy: 10 },
  puppy_sunhat: { slot: "hat", scale: 0.44, dx: 0, dy: 16 },
  ribbon_silk: { slot: "clip", scale: 0.22, dx: 50, dy: 12 },
  santahat: { slot: "hat", scale: 0.40, dx: 4, dy: 6 },
  starclip: { slot: "clip", scale: 0.17, dx: 54, dy: 10 },
  tiara: { slot: "hat", scale: 0.30, dx: 0, dy: 8 },
  tiger_bandana: { slot: "hat", scale: 0.38, dx: 0, dy: 32 },
  tiger_star: { slot: "clip", scale: 0.18, dx: 54, dy: 8 },
  tiger_wang: { slot: "hat", scale: 0.25, dx: 0, dy: 10 },
};

const PET_CROWN_Y: Record<string, number> = { bunny: 135, kitten: 138, puppy: 146, panda: 138, tiger: 142, dragon: 135 };
const PET_EYE_Y: Record<string, number> = { bunny: 226, kitten: 230, puppy: 234, panda: 230, tiger: 232, dragon: 226 };

// Grounded dollhouse room placement for all 17 furniture items (percentages of room stage)
type FurnPos = { left: string; top?: string; bottom?: string; width: string; z: number };
const FURN_POS: Record<string, FurnPos> = {
  rug: { left: "50%", bottom: "-14%", width: "56%", z: 2 },
  chandelier: { left: "50%", top: "0%", width: "26%", z: 4 },
  fairylights: { left: "50%", top: "2%", width: "62%", z: 4 },
  window_frame: { left: "50%", top: "6%", width: "30%", z: 1 },
  clock: { left: "24%", top: "12%", width: "16%", z: 3 },
  bookshelf: { left: "15%", bottom: "18%", width: "24%", z: 3 },
  desk: { left: "82%", bottom: "16%", width: "25%", z: 3 },
  tea_table: { left: "81%", bottom: "12%", width: "24%", z: 5 },
  plant: { left: "14%", bottom: "12%", width: "18%", z: 5 },
  lamp: { left: "85%", bottom: "15%", width: "18%", z: 4 },
  plushie: { left: "22%", bottom: "8%", width: "21%", z: 8 },
  musicbox: { left: "78%", bottom: "10%", width: "16%", z: 8 },
  cushion_cloud: { left: "21%", bottom: "7%", width: "24%", z: 4 },
  d_cat_bed: { left: "78%", bottom: "7%", width: "25%", z: 4 },
  d_cherry_arch: { left: "50%", bottom: "16%", width: "58%", z: 2 },
  ny_lantern_pair: { left: "50%", top: "1%", width: "38%", z: 4 },
  ny_peach_tree: { left: "17%", bottom: "11%", width: "24%", z: 5 },
};

// Known 3D asset sets so Item3DIcon knows exact folder
const OUTFITS_3D = new Set([
  "scarf","hoodie","dress","aodai","cardigan","aodai_pink","aodai_red","aodai_white","sweater_heart","hanfu_jade","aodai_gold",
  "princess_gown","trench_coat","lolita_dress","velvet_cape","ny_tangzhuang","ny_aodai_2027","d_sailor_pink","d_kimono_spring","d_magic_cloak",
  "bunny_tutu","bunny_berry","bunny_pajama","panda_hanfu","panda_bamboodress","panda_tea","kitten_maid","kitten_sailor","kitten_cape",
  "tiger_kungfu","tiger_sport","tiger_royal","dragon_wingcape","dragon_cloud","dragon_star","puppy_raincoat","puppy_overalls","puppy_picnic",
]);
const ROOMS_3D = new Set([
  "sakura","beach","night","bamboo","cafe","cloud","tetroom","moonroom","qixiroom","valroom","w38room","w2010room","snowroom",
  "bakery","rosegarden","teahouse","aurora","palace","ny_fireworks_room","d_sunset_room",
]);
const FURNS_3D = new Set(Object.keys(FURN_POS));
const FOODS_3D = new Set(["boba","baozi","banhmi","mooncake","pho","tangyuan","matcha","strawberry"]);
const HOLDS_3D = new Set(["lixi","lantern","fan","rose","bouquet","gift","ny_fan_gold","d_boba_plush","d_wand_star","d_bouquet_rose"]);

export function Item3DIcon({ id, size = 32 }: { id?: string; size?: number }): ReactNode | null {
  if (!id) return null;
  let rel = "";
  let isRoom = false;
  if (OUTFITS_3D.has(id)) rel = `outfits_thumb/${id}.webp`;
  else if (ACC_META[id]) rel = `acc/${id}.webp`;
  else if (ROOMS_3D.has(id)) { rel = `rooms/${id}.webp`; isRoom = true; }
  else if (FURNS_3D.has(id)) rel = `furn/${id}.webp`;
  else if (FOODS_3D.has(id)) rel = `food/${id}.webp`;
  else if (HOLDS_3D.has(id)) rel = `hold/${id}.webp`;
  else return null;

  return (
    <img
      src={artUrl(rel)}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{
        width: size,
        height: isRoom ? Math.round(size * 0.72) : size,
        objectFit: isRoom ? "cover" : "contain",
        borderRadius: isRoom ? Math.max(6, Math.round(size * 0.2)) : 0,
        display: "inline-block",
        verticalAlign: "middle",
        filter: isRoom ? "drop-shadow(0 2px 4px rgba(80,40,60,.18))" : "drop-shadow(0 3px 5px rgba(80,40,60,.18))",
        pointerEvents: "none",
      }}
    />
  );
}

type Equip3D = { acc?: string; outfit?: string; room?: string; furn?: string[]; hold?: string };

export function Pet3D({
  kind,
  stage,
  mood = "ok",
  equip = {},
  act = "",
  lite = false,
  dirty = false,
  size,
  inRoom = false,
}: {
  kind: string;
  stage: number;
  mood?: string;
  equip?: Equip3D;
  act?: string;
  lite?: boolean;
  dirty?: boolean;
  size?: number | string;
  inRoom?: boolean;
}) {
  const sp = ["bunny", "kitten", "puppy", "panda", "tiger", "dragon"].includes(kind) ? kind : "bunny";
  const expr = mood === "great" ? "great" : mood === "miss" ? "miss" : "ok";
  const isEgg = (stage || 0) <= 0;
  const moveCls = [
    "pet3d-rig",
    lite ? "pet-lite" : "",
    mood === "miss" ? "pet-sad" : "",
    act ? `pet-act-${act} pet-busy` : "",
    "pet-move",
  ].filter(Boolean).join(" ");

  // Handle bunnyears on bunny cleanly (avoid doubling ears!)
  const rawAcc = equip.acc;
  const accId = rawAcc === "bunnyears" && sp === "bunny" ? "bow" : rawAcc;
  const am = accId ? ACC_META[accId] : undefined;

  const accStyle = (m: AccMeta): React.CSSProperties => {
    const wPct = m.scale * 100;
    const cx = 256 + m.dx;
    let cy = PET_CROWN_Y[sp] || 138;
    const wPx = 512 * m.scale;
    if (m.slot === "wings") cy = 315 + m.dy;
    else if (m.slot === "hat") cy = (PET_CROWN_Y[sp] || 138) - wPx * 0.28 + m.dy;
    else if (m.slot === "headphones") cy = (PET_CROWN_Y[sp] || 138) + wPx * 0.14 + m.dy;
    else if (m.slot === "glasses") cy = (PET_EYE_Y[sp] || 230) + m.dy;
    else if (m.slot === "forehead") cy = (PET_EYE_Y[sp] || 230) - 46 + m.dy;
    else if (m.slot === "clip") cy = (PET_CROWN_Y[sp] || 138) + 22 + m.dy;
    else if (m.slot === "neck") cy = 312 + m.dy;
    return {
      position: "absolute",
      left: `${((cx - wPx / 2) / 512) * 100}%`,
      top: `${((cy - wPx / 2) / 512) * 100}%`,
      width: `${wPct}%`,
      height: `${wPct}%`,
      objectFit: "contain",
      pointerEvents: "none",
    };
  };

  // Stage scale: egg is compact; pet grows gently across stages 1..3 while staying big & adorable
  const stageScale = isEgg ? 0.78 : stage === 1 ? 0.90 : stage === 2 ? 0.96 : 1.02;

  return (
    <div
      className="pet3d-box"
      style={{
        position: "relative",
        width: inRoom ? "100%" : size,
        height: inRoom ? "100%" : typeof size === "number" ? size : undefined,
        aspectRatio: "1 / 1",
        userSelect: "none",
      }}
    >
      {/* Grounded warm contact shadow directly beneath feet */}
      <div
        className="pet3d-shadow"
        style={{
          position: "absolute",
          left: "50%",
          bottom: inRoom ? "5%" : "6%",
          transform: "translateX(-50%)",
          width: isEgg ? "42%" : "52%",
          height: "11%",
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(62,30,45,.42) 0%, rgba(62,30,45,.18) 52%, transparent 78%)",
          filter: "blur(3px)",
          pointerEvents: "none",
        }}
      />

      <div
        className={moveCls}
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 88%",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${stageScale})`,
            transformOrigin: "50% 90%",
          }}
        >
          {isEgg ? (
            <img
              src={artUrl("pets/egg.webp")}
              alt=""
              draggable={false}
              style={{ position: "absolute", left: "14%", top: "18%", width: "72%", height: "72%", objectFit: "contain", pointerEvents: "none" }}
            />
          ) : (
            <>
              {am && am.slot === "wings" && accId && (
                <img src={artUrl(`acc/${accId}.webp`)} alt="" draggable={false} style={accStyle(am)} />
              )}
              <img
                src={artUrl(`pets/${sp}_body.webp`)}
                alt=""
                draggable={false}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
              />
              {equip.outfit && OUTFITS_3D.has(equip.outfit) && (
                <img
                  src={artUrl(`outfits/${equip.outfit}.webp`)}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
                />
              )}
              <img
                src={artUrl(`pets/${sp}_head_${expr}.webp`)}
                alt=""
                draggable={false}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
              />
              {am && am.slot !== "wings" && accId && (
                <img src={artUrl(`acc/${accId}.webp`)} alt="" draggable={false} style={accStyle(am)} />
              )}
              {equip.hold && HOLDS_3D.has(equip.hold) && (
                <img
                  src={artUrl(`hold/${equip.hold}.webp`)}
                  alt=""
                  draggable={false}
                  style={{
                    position: "absolute",
                    right: "10%",
                    bottom: "15%",
                    width: "26%",
                    height: "26%",
                    objectFit: "contain",
                    filter: "drop-shadow(0 3px 5px rgba(50,25,35,.22))",
                    pointerEvents: "none",
                  }}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Particle & Action FX SVG Overlay (fireworks, petals, hearts, stars, sleep Zzz, sparkles, poop) */}
      {(act || dirty) && (
        <svg
          viewBox="0 0 200 220"
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible", zIndex: 12 }}
        >
          {dirty && <PoopSvg />}
          {act && <ActionFx act={act} />}
        </svg>
      )}
    </div>
  );
}

export function Room3D({
  id = "sakura",
  furn = [],
  size,
  children,
}: {
  id?: string;
  furn?: string[];
  size: number | string;
  children: ReactNode;
}) {
  const roomKey = ROOMS_3D.has(id) ? id : "sakura";
  const furnList = Array.isArray(furn) ? furn.filter((f) => FURN_POS[f]) : [];

  return (
    <div
      className="pet3d-room"
      style={{
        position: "relative",
        width: size,
        aspectRatio: "16 / 12",
        borderRadius: 24,
        overflow: "hidden",
        boxShadow: "0 14px 36px rgba(120, 62, 92, .18), inset 0 1px 0 rgba(255,255,255,.65)",
        border: "1.5px solid rgba(255,255,255,.72)",
        background: "#fbe8f0",
      }}
    >
      {/* 3D Rendered Room Backdrop */}
      <img
        src={artUrl(`rooms/${roomKey}.webp`)}
        alt=""
        draggable={false}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center bottom",
          pointerEvents: "none",
        }}
      />

      {/* Subtle warm sunlight vignette & floor grounding glaze */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 20% 12%, rgba(255,248,232,.22) 0%, transparent 55%), linear-gradient(180deg, transparent 68%, rgba(55,28,42,.10) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Equipped 3D Furniture */}
      {furnList.map((f) => {
        const p = FURN_POS[f];
        return (
          <img
            key={f}
            src={artUrl(`furn/${f}.webp`)}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              left: p.left,
              top: p.top,
              bottom: p.bottom,
              width: p.width,
              transform: f === "rug" ? "translateX(-50%) scaleY(0.38)" : "translateX(-50%)",
              objectFit: "contain",
              zIndex: p.z,
              filter: f === "rug"
                ? "drop-shadow(0 2px 4px rgba(55,25,35,.16))"
                : "drop-shadow(0 6px 10px rgba(55,25,35,.22))",
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Generous, grounded 3D Pet Hero */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "5%",
          transform: "translateX(-50%)",
          width: "58%",
          maxWidth: 230,
          zIndex: 6,
        }}
      >
        {children}
      </div>
    </div>
  );
}
