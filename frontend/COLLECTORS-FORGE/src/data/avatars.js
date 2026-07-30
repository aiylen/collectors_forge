// Preset collector avatars — no external images, just emoji on a neon-colored badge.
// Keeping this local (no network calls) so it never breaks if offline.
export const AVATARS = [
  { id: "m1", emoji: "🧑‍🚀", gender: "male", color: "#00f5ff" },
  { id: "m2", emoji: "🕵️‍♂️", gender: "male", color: "#39ff14" },
  { id: "m3", emoji: "🧔", gender: "male", color: "#f5e642" },
  { id: "m4", emoji: "🥷", gender: "male", color: "#b400ff" },
  { id: "m5", emoji: "👨‍🎤", gender: "male", color: "#ff2d78" },
  { id: "m6", emoji: "🤠", gender: "male", color: "#ff6b00" },

  { id: "f1", emoji: "👩‍🚀", gender: "female", color: "#ff2d78" },
  { id: "f2", emoji: "🕵️‍♀️", gender: "female", color: "#00f5ff" },
  { id: "f3", emoji: "👸", gender: "female", color: "#b400ff" },
  { id: "f4", emoji: "🧝‍♀️", gender: "female", color: "#39ff14" },
  { id: "f5", emoji: "👩‍🎤", gender: "female", color: "#f5e642" },
  { id: "f6", emoji: "👩‍🎨", gender: "female", color: "#ff6b00" },

  { id: "n1", emoji: "🤖", gender: "unspecified", color: "#00f5ff" },
  { id: "n2", emoji: "👽", gender: "unspecified", color: "#39ff14" },
  { id: "n3", emoji: "🧙", gender: "unspecified", color: "#b400ff" },
  { id: "n4", emoji: "🦸", gender: "unspecified", color: "#ff2d78" },
];

export function getAvatar(id) {
  return AVATARS.find((a) => a.id === id) || null;
}
