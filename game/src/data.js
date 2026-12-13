// Duskline data: three waters, eighteen fish, three upgrades, weather.
export const WATERS = [
  { id: "pond", name: "Willow Pond", tag: "Dawn · calm water", unlock: 0,
    sky: ["#2b4a7a", "#e88ca0", "#ffd9a0"], water: ["#2e7d9b", "#123a5c"], sun: "#ffe3a3", sunY: 300 },
  { id: "estuary", name: "Amber Estuary", tag: "Dusk · tidal current", unlock: 120,
    sky: ["#3a2a6b", "#c94f6d", "#ffb36b"], water: ["#7a4a7d", "#1d2a5e"], sun: "#ffb36b", sunY: 330 },
  { id: "moondeep", name: "The Moondeep", tag: "Night · lantern dark", unlock: 420,
    sky: ["#060d2e", "#12305e", "#2a6b7d"], water: ["#0e3a5c", "#04101f"], sun: "#eaf6ff", sunY: 120 },
];
// rarity: 0 common, 1 fine, 2 rare, 3 epic, 4 legend
export const FISH = [
  // Willow Pond
  { name: "Pond Minnow", water: 0, rarity: 0, kg: [0.1, 0.4], value: 4, hue: "#9fd8e8", shape: 0 },
  { name: "Sun Perch", water: 0, rarity: 0, kg: [0.3, 1.2], value: 9, hue: "#ffc46b", shape: 1 },
  { name: "Willow Carp", water: 0, rarity: 1, kg: [1.0, 3.5], value: 18, hue: "#a8d88a", shape: 2 },
  { name: "Blush Koi", water: 0, rarity: 2, kg: [0.8, 2.4], value: 42, hue: "#ff9db0", shape: 2 },
  { name: "Mirror Pike", water: 0, rarity: 2, kg: [2.0, 6.0], value: 55, hue: "#cfe8ff", shape: 3 },
  { name: "Dawn Herald", water: 0, rarity: 3, kg: [3.0, 7.0], value: 130, hue: "#ffe9a8", shape: 4 },
  // Amber Estuary
  { name: "Tide Sprat", water: 1, rarity: 0, kg: [0.2, 0.6], value: 7, hue: "#b0c8e8", shape: 0 },
  { name: "Amber Mullet", water: 1, rarity: 0, kg: [0.5, 1.8], value: 14, hue: "#e8a86b", shape: 1 },
  { name: "Reed Bass", water: 1, rarity: 1, kg: [1.2, 4.0], value: 28, hue: "#7db88a", shape: 1 },
  { name: "Copper Eel", water: 1, rarity: 2, kg: [1.5, 5.0], value: 64, hue: "#d88a5c", shape: 5 },
  { name: "Glass Sturgeon", water: 1, rarity: 3, kg: [6.0, 14.0], value: 150, hue: "#d8f4ff", shape: 3 },
  { name: "Ember Salmon", water: 1, rarity: 3, kg: [4.0, 9.0], value: 175, hue: "#ff7d5c", shape: 2 },
  // The Moondeep
  { name: "Lantern Fry", water: 2, rarity: 0, kg: [0.1, 0.5], value: 12, hue: "#ffe9a8", shape: 0 },
  { name: "Moon Mackerel", water: 2, rarity: 1, kg: [0.6, 2.2], value: 30, hue: "#a8c8ff", shape: 1 },
  { name: "Velvet Ray", water: 2, rarity: 2, kg: [5.0, 12.0], value: 95, hue: "#9d8aff", shape: 6 },
  { name: "Starfin Tuna", water: 2, rarity: 2, kg: [8.0, 20.0], value: 120, hue: "#5cc8e8", shape: 3 },
  { name: "Abyss Angler", water: 2, rarity: 3, kg: [3.0, 8.0], value: 230, hue: "#7dffd4", shape: 4 },
  { name: "Lantern Leviathan", water: 2, rarity: 4, kg: [40.0, 80.0], value: 999, hue: "#fff3b0", shape: 4 },
];
export const RARITY = ["Common", "Fine", "Rare", "Epic", "LEGEND"];
export const RARITY_COLOR = ["#cfe3ee", "#8fe3a8", "#6bc8ff", "#d89dff", "#ffd94d"];
export const UPGRADES = [
  { id: "rod", name: "Bamboo Rod → Carbon Rod", icon: "🎣", desc: "Wider green zone when reeling.", costs: [60, 140, 300] },
  { id: "line", name: "Braided Line", icon: "🧵", desc: "Line survives longer in the red.", costs: [50, 120, 260] },
  { id: "lure", name: "Glow Lure", icon: "✨", desc: "Rarer fish bite more often.", costs: [70, 160, 340] },
];
export const WEATHER = [
  { name: "Calm", icon: "☀️", bite: 1.0, rare: 0 },
  { name: "Breeze", icon: "🌬️", bite: 0.85, rare: 0.02 },
  { name: "Light rain", icon: "🌦️", bite: 0.7, rare: 0.05 },
  { name: "Moonrise", icon: "🌙", bite: 0.9, rare: 0.08 },
];
export const CASTS_PER_DAY = 10;
