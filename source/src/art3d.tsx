import { useState, type ReactNode } from "react";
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

type AccMeta = { slot: "hat" | "face" | "neck" | "hold" | "wings"; scale: number; dx: number; dy: number; wrap?: boolean };

// Calibrated 512x512 canonical pet coordinates:
// Head crown y=118; forehead y=130..168; eyes y=186..224; neck y=292..306; right paw x=336..364, y=354..382.
export const ACC_META: Record<string, AccMeta> = {
  // Wrapping hats — bottom rim sits snugly on forehead, back rim wraps behind head
  beret:           { slot: "hat", scale: 0.38, dx: 4,  dy: 18, wrap: true },
  panda_beret:     { slot: "hat", scale: 0.38, dx: 4,  dy: 18, wrap: true },
  pearl_beret:     { slot: "hat", scale: 0.38, dx: 4,  dy: 18, wrap: true },
  nonla:           { slot: "hat", scale: 0.50, dx: 0,  dy: -4, wrap: true },
  puppy_sunhat:    { slot: "hat", scale: 0.48, dx: 0,  dy: 4,  wrap: true },
  santahat:        { slot: "hat", scale: 0.40, dx: 6,  dy: 4,  wrap: true },
  tiger_bandana:   { slot: "hat", scale: 0.38, dx: 0,  dy: 50, wrap: true },
  d_bunny_hood:    { slot: "hat", scale: 0.56, dx: 0,  dy: 74, wrap: true },
  cat_headphones:  { slot: "hat", scale: 0.48, dx: 0,  dy: 78, wrap: true },

  // Crowns, Tiaras & Wreaths — seated snugly on crown/forehead (never floating)
  crown:           { slot: "hat", scale: 0.36, dx: 0,  dy: 44 },
  crystal_crown:   { slot: "hat", scale: 0.30, dx: 0,  dy: 36 },
  tiara:           { slot: "hat", scale: 0.32, dx: 0,  dy: 38 },
  moon_tiara:      { slot: "hat", scale: 0.32, dx: 0,  dy: 36 },
  ny_crown_gold:   { slot: "hat", scale: 0.32, dx: 0,  dy: 32 },
  tiger_wang:      { slot: "hat", scale: 0.26, dx: 0,  dy: 46 },
  bunnyears:       { slot: "hat", scale: 0.38, dx: 0,  dy: 8 },
  bunnyears_bunny: { slot: "hat", scale: 0.28, dx: 0,  dy: 58 },

  // Halos
  angel_wings:     { slot: "hat", scale: 0.36, dx: 0,  dy: -44 },
  dragon_halo:     { slot: "hat", scale: 0.32, dx: 0,  dy: 26 },

  // Hairpins, Bows, Clips & Forehead Gems
  bow:             { slot: "hat", scale: 0.26, dx: 0,  dy: 64 },
  ribbon_silk:     { slot: "hat", scale: 0.28, dx: 0,  dy: 62 },
  bunny_earbow:    { slot: "hat", scale: 0.22, dx: 44, dy: 58 },
  bunny_carrot:    { slot: "hat", scale: 0.22, dx: 52, dy: 92 },
  cherry_clip:     { slot: "hat", scale: 0.20, dx: 52, dy: 98 },
  d_butterfly_pin: { slot: "hat", scale: 0.22, dx: 52, dy: 96 },
  dragon_hornflow: { slot: "hat", scale: 0.24, dx: 46, dy: 76 },
  hairpin:         { slot: "hat", scale: 0.22, dx: 52, dy: 96 },
  kitten_fish:     { slot: "hat", scale: 0.20, dx: 52, dy: 100 },
  kitten_yarn:     { slot: "hat", scale: 0.22, dx: 52, dy: 96 },
  lotus_pin:       { slot: "hat", scale: 0.22, dx: 52, dy: 94 },
  ny_hairpin:      { slot: "hat", scale: 0.22, dx: 52, dy: 94 },
  panda_bamboo:    { slot: "hat", scale: 0.22, dx: 50, dy: 94 },
  panda_leaf:      { slot: "hat", scale: 0.22, dx: 0,  dy: 56 },
  puppy_bone:      { slot: "hat", scale: 0.22, dx: 52, dy: 96 },
  starclip:        { slot: "hat", scale: 0.20, dx: 52, dy: 98 },
  tiger_star:      { slot: "hat", scale: 0.22, dx: 50, dy: 96 },
  dragon_gem:      { slot: "hat", scale: 0.13, dx: 0,  dy: 122 },

  // Glasses — translucent lenses centered on eyes
  glasses:         { slot: "face", scale: 0.38, dx: 0, dy: 118 },
  heartglasses:    { slot: "face", scale: 0.38, dx: 0, dy: 118 },
  d_star_glasses:  { slot: "face", scale: 0.38, dx: 0, dy: 118 },

  // Necklaces & Collars — seated on neck below chin
  bunny_pearl:     { slot: "neck", scale: 0.28, dx: 0, dy: 244 },
  kitten_bell:     { slot: "neck", scale: 0.17, dx: 0, dy: 276 },
  puppy_bell:      { slot: "neck", scale: 0.28, dx: 0, dy: 268 },

  // Held Items — held cleanly in the pet's right paw, 100% clear of cheek & face!
  fan:             { slot: "hold", scale: 0.25, dx: 114, dy: 308 },
  ny_fan_gold:     { slot: "hold", scale: 0.25, dx: 114, dy: 308 },
  bouquet:         { slot: "hold", scale: 0.26, dx: 112, dy: 310 },
  d_bouquet_rose:  { slot: "hold", scale: 0.26, dx: 112, dy: 310 },
  d_boba_plush:    { slot: "hold", scale: 0.24, dx: 110, dy: 316 },
  d_wand_star:     { slot: "hold", scale: 0.27, dx: 116, dy: 300 },
  gift:            { slot: "hold", scale: 0.24, dx: 110, dy: 318 },
  lantern:         { slot: "hold", scale: 0.26, dx: 114, dy: 310 },
  lixi:            { slot: "hold", scale: 0.23, dx: 108, dy: 318 },
  rose:            { slot: "hold", scale: 0.25, dx: 114, dy: 308 },
};

// Fur tones per species for natural blinking eyelid overlay
const FUR_TONE: Record<string, string> = {
  bunny: "#fff5ee",
  kitten: "#f6cfab",
  puppy: "#f2cb9e",
  panda: "#2c2830",
  tiger: "#f6a94f",
  dragon: "#b9dfc4",
};

// Grounded, non-overlapping dollhouse room placement for all 17 furniture items
type FurnPos = { left: string; top?: string; bottom?: string; width: string; z: number };
const FURN_POS: Record<string, FurnPos> = {
  // Floor rug — rendered in true flat floor perspective UNDER the pet!
  rug:             { left: "50%", bottom: "1%",  width: "52%", z: 2 },
  // Floor cushions & beds — well-separated left/right
  cushion_cloud:   { left: "29%", bottom: "5%",  width: "20%", z: 4 },
  d_cat_bed:       { left: "78%", bottom: "5%",  width: "22%", z: 4 },
  // Foreground side props
  plushie:         { left: "16%", bottom: "8%",  width: "19%", z: 8 },
  musicbox:        { left: "81%", bottom: "10%", width: "16%", z: 8 },
  // Midground side furniture
  lamp:            { left: "14%", bottom: "15%", width: "20%", z: 4 },
  plant:           { left: "86%", bottom: "14%", width: "21%", z: 5 },
  bookshelf:       { left: "15%", bottom: "18%", width: "25%", z: 3 },
  desk:            { left: "83%", bottom: "16%", width: "25%", z: 3 },
  tea_table:       { left: "20%", bottom: "12%", width: "24%", z: 5 },
  ny_peach_tree:   { left: "84%", bottom: "13%", width: "24%", z: 5 },
  d_cherry_arch:   { left: "50%", bottom: "8%",  width: "68%", z: 2 },
  // Wall & ceiling items
  window_frame:    { left: "50%", top: "4%",     width: "32%", z: 1 },
  clock:           { left: "75%", top: "10%",    width: "15%", z: 3 },
  fairylights:     { left: "50%", top: "1%",     width: "84%", z: 4 },
  chandelier:      { left: "50%", top: "0%",     width: "25%", z: 4 },
  ny_lantern_pair: { left: "50%", top: "2%",     width: "36%", z: 4 },
};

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

export function Item3DIcon({ id, size = 32, onFallback }: { id?: string; size?: number; onFallback?: ReactNode }): ReactNode | null {
  const [failed, setFailed] = useState(false);
  if (!id || failed) return onFallback ?? null;
  let rel = "";
  let isRoom = false;
  if (OUTFITS_3D.has(id)) rel = `outfits_thumb/${id}.webp`;
  else if (ACC_META[id] && ACC_META[id].slot !== "hold") rel = `acc/${id}.webp`;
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
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: isRoom ? Math.round(size * 0.72) : size,
        objectFit: isRoom ? "cover" : "contain",
        borderRadius: isRoom ? Math.max(8, Math.round(size * 0.18)) : 0,
        display: "inline-block",
        verticalAlign: "middle",
        filter: isRoom ? "drop-shadow(0 3px 6px rgba(80,40,60,.18))" : "drop-shadow(0 4px 6px rgba(80,40,60,.18))",
        pointerEvents: "none",
      }}
    />
  );
}

type Equip3D = { acc?: string; outfit?: string; room?: string; furn?: string[]; hold?: string };

function boxStyle(scale: number, dx: number, dy: number, extra?: React.CSSProperties): React.CSSProperties {
  const wPct = scale * 100;
  const wPx = 512 * scale;
  return {
    position: "absolute",
    left: `${((256 - wPx / 2 + dx) / 512) * 100}%`,
    top: `${(dy / 512) * 100}%`,
    width: `${wPct}%`,
    height: `${wPct}%`,
    objectFit: "contain",
    pointerEvents: "none",
    ...extra,
  };
}

function hideBrokenLayer(e: { currentTarget: HTMLImageElement }) {
  e.currentTarget.style.visibility = "hidden";
}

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
  fallback,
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
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed && fallback) return <>{fallback}</>;

  const sp = ["bunny", "kitten", "puppy", "panda", "tiger", "dragon"].includes(kind) ? kind : "bunny";
  const expr = mood === "great" ? "great" : mood === "miss" ? "miss" : "ok";
  const st = Math.max(0, Math.min(4, stage || 0));
  const isEgg = st <= 0;

  const moveCls = [
    "pet3d-rig",
    lite ? "pet-lite" : "",
    mood === "miss" ? "pet-sad" : "",
    act ? `pet-act-${act} pet-busy` : "",
    "pet-move",
  ].filter(Boolean).join(" ");

  // Bunny gets a dedicated moon-rabbit headband variant for `bunnyears` instead of doubling ears or replacing with a bow
  const rawAcc = equip.acc;
  const accId = rawAcc === "bunnyears" && sp === "bunny" ? "bunnyears_bunny" : rawAcc;
  const am = accId ? ACC_META[accId] : undefined;
  const hm = equip.hold && HOLDS_3D.has(equip.hold) ? ACC_META[equip.hold] : undefined;
  const hasOutfit = !!(equip.outfit && OUTFITS_3D.has(equip.outfit));

  // Visible growth across all 5 stages (0 Egg -> 1 Baby -> 2 Kinder -> 3 School -> 4 Graduate)
  const stageScale = isEgg ? 0.72 : st === 1 ? 0.76 : st === 2 ? 0.86 : st === 3 ? 0.96 : 1.06;

  // Natural blinking on open-eye expressions (ok/miss) when not lite/sleeping
  const showBlink = !isEgg && !lite && expr !== "great" && act !== "sleep" && act !== "nap";
  const lidColor = FUR_TONE[sp] || "#fff5ee";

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
          bottom: inRoom ? "4%" : "5%",
          transform: "translateX(-50%)",
          width: isEgg ? "40%" : `${Math.round(48 * stageScale)}%`,
          height: "10%",
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(62,30,45,.42) 0%, rgba(62,30,45,.16) 55%, transparent 80%)",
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
              onError={(e) => { hideBrokenLayer(e); setFailed(true); }}
              style={{ position: "absolute", left: "14%", top: "18%", width: "72%", height: "72%", objectFit: "contain", pointerEvents: "none" }}
            />
          ) : (
            <>
              {/* Wrapping hat back-rim behind head */}
              {am && am.wrap && accId && (
                <img onError={hideBrokenLayer}
                  src={artUrl(`acc/${accId}.webp`)}
                  alt=""
                  draggable={false}
                  style={boxStyle(am.scale * 1.05, am.dx, am.dy + 10, { filter: "brightness(0.68)" })}
                />
              )}

              {/* Angel wings behind back */}
              {am && am.slot === "wings" && accId && (
                <img onError={hideBrokenLayer} src={artUrl(`acc/${accId}.webp`)} alt="" draggable={false} style={boxStyle(am.scale, am.dx, am.dy)} />
              )}

              {/* Base 3D body */}
              <img
                src={artUrl(`pets/${sp}_body.webp`)}
                alt=""
                draggable={false}
                onError={(e) => { hideBrokenLayer(e); setFailed(true); }}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
              />

              {/* Equipped 3D Outfit OR Growth Stage Default Outfit */}
              {hasOutfit ? (
                <img onError={hideBrokenLayer}
                  src={artUrl(`outfits/${equip.outfit}.webp`)}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
                />
              ) : st === 1 ? (
                <img onError={hideBrokenLayer}
                  src={artUrl("stage/stage1_shell.webp")}
                  alt=""
                  draggable={false}
                  style={boxStyle(0.43, 0, 315)}
                />
              ) : st === 2 ? (
                <img onError={hideBrokenLayer}
                  src={artUrl("stage/stage2_bib.webp")}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
                />
              ) : st === 3 ? (
                <img onError={hideBrokenLayer}
                  src={artUrl("stage/stage3_collar.webp")}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
                />
              ) : st === 4 ? (
                <img onError={hideBrokenLayer}
                  src={artUrl("stage/stage4_gown.webp")}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
                />
              ) : null}

              {/* Swappable 3D Head with Expression */}
              <img
                src={artUrl(`pets/${sp}_head_${expr}.webp`)}
                alt=""
                draggable={false}
                onError={(e) => { hideBrokenLayer(e); setFailed(true); }}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none" }}
              />

              {/* Subtle natural blinking eyelid sweep */}
              {showBlink && (
                <div className="pet3d-blink" aria-hidden="true" style={{ position: "absolute", left: "31%", top: "39%", width: "38%", height: "7.5%", pointerEvents: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ width: "34%", height: "100%", borderRadius: "50%", background: lidColor, borderBottom: "2px solid rgba(55,30,42,.55)", boxShadow: "inset 0 2px 3px rgba(255,255,255,.35)" }} />
                  <span style={{ width: "34%", height: "100%", borderRadius: "50%", background: lidColor, borderBottom: "2px solid rgba(55,30,42,.55)", boxShadow: "inset 0 2px 3px rgba(255,255,255,.35)" }} />
                </div>
              )}

              {/* Equipped Accessory OR Stage Default Headwear */}
              {am && am.slot !== "wings" && accId ? (
                <img onError={hideBrokenLayer} src={artUrl(`acc/${accId}.webp`)} alt="" draggable={false} style={boxStyle(am.scale, am.dx, am.dy)} />
              ) : st === 2 ? (
                <img onError={hideBrokenLayer} src={artUrl("stage/stage2_hat.webp")} alt="" draggable={false} style={boxStyle(0.30, 0, 28)} />
              ) : st === 4 ? (
                <img onError={hideBrokenLayer} src={artUrl("stage/stage4_cap.webp")} alt="" draggable={false} style={boxStyle(0.41, 0, 4)} />
              ) : null}

              {/* Equipped Held Item IN PAW OR Stage 4 Graduate Diploma */}
              {hm && equip.hold ? (
                <img onError={hideBrokenLayer}
                  src={artUrl(`hold/${equip.hold}.webp`)}
                  alt=""
                  draggable={false}
                  style={boxStyle(hm.scale, hm.dx, hm.dy, { filter: "drop-shadow(0 3px 5px rgba(50,25,35,.22))" })}
                />
              ) : st === 4 && !hasOutfit ? (
                <img onError={hideBrokenLayer}
                  src={artUrl("stage/stage4_diploma.webp")}
                  alt=""
                  draggable={false}
                  style={boxStyle(0.28, 76, 306, { filter: "drop-shadow(0 3px 5px rgba(50,25,35,.22))" })}
                />
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Particle & Action FX SVG Overlay — carries pet-act-${act} so ALL 6 unlockable actions + care FX play visibly! */}
      {(act || dirty) && (
        <svg
          viewBox="0 0 200 220"
          aria-hidden="true"
          className={act ? `pet-act-${act}` : undefined}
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
  fallback,
}: {
  id?: string;
  furn?: string[];
  size: number | string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed && fallback) return <>{fallback}</>;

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
      <img
        src={artUrl(`rooms/${roomKey}.webp`)}
        alt=""
        draggable={false}
        onError={() => setFailed(true)}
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

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 20% 12%, rgba(255,248,232,.20) 0%, transparent 55%), linear-gradient(180deg, transparent 68%, rgba(55,28,42,.10) 100%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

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
              transform: "translateX(-50%)",
              objectFit: "contain",
              zIndex: p.z,
              filter: f === "rug"
                ? "drop-shadow(0 2px 5px rgba(55,25,35,.15))"
                : "drop-shadow(0 6px 10px rgba(55,25,35,.22))",
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Grounded 3D Pet Hero standing squarely on floor / rug */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "5%",
          transform: "translateX(-50%)",
          width: "56%",
          maxWidth: 230,
          zIndex: 6,
        }}
      >
        {children}
      </div>
    </div>
  );
}
