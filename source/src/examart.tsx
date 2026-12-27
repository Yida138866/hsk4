import React from "react";
import { artUrl } from "./art3d";

const SCENES = new Set([
  "coffee_laptop",
  "rain_umbrella",
  "cooking_kitchen",
  "park_jogging",
  "packing_suitcase",
  "library_study",
  "gift_box",
  "phone_order",
  "train_window",
  "team_meeting",
]);

export function ExamScene({ id, alt }: { id: string; alt: string }) {
  const key = SCENES.has(id) ? id : "coffee_laptop";
  return (
    <div
      className="exam-scene-card"
      style={{
        width: "100%",
        maxWidth: 400,
        margin: "0 auto 12px",
        borderRadius: 18,
        overflow: "hidden",
        border: "1.5px solid rgba(255,255,255,.75)",
        boxShadow: "0 10px 26px rgba(100, 52, 78, .15), inset 0 1px 0 rgba(255,255,255,.65)",
        background: "var(--sf2)",
      }}
    >
      <img
        src={artUrl(`exam/${key}.webp`)}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{
          display: "block",
          width: "100%",
          aspectRatio: "16 / 9",
          objectFit: "cover",
        }}
      />
    </div>
  );
}
