// The twelve worlds of Twin Panels. Each theme owns a palette, a backdrop
// style and the cast of objects that may appear in its scenes. Five scenes
// are generated per theme, sixty scenes in all.

export const THEMES = [
  {
    id: 'garden', name: 'Sunny Garden', backdrop: 'hills',
    sky: ['#bfe8ff', '#eaf9ff'], ground: '#7ec850', groundDark: '#5da83a',
    accent: '#ff8fab', kinds: ['tree', 'flower', 'house', 'sun', 'cloud', 'bird', 'mushroom', 'rock'],
    palette: ['#ff5d8f', '#ffb703', '#8ecae6', '#ffffff', '#e76f51', '#9b5de5'],
  },
  {
    id: 'reef', name: 'Coral Reef', backdrop: 'waves',
    sky: ['#0b5e8a', '#38b6c9'], ground: '#f4e3b2', groundDark: '#e0c98d',
    accent: '#ff7b6b', kinds: ['fish', 'coral', 'shell', 'starfish', 'rock', 'bubble', 'seaweed', 'crab'],
    palette: ['#ff8fa3', '#ffd166', '#06d6a0', '#f9f7f3', '#ef476f', '#4cc9f0'],
  },
  {
    id: 'space', name: 'Deep Space', backdrop: 'stars',
    sky: ['#0b1026', '#232a52'], ground: '#3a3f66', groundDark: '#2b2f4d',
    accent: '#ffd166', kinds: ['planet', 'rocket', 'star', 'moon', 'satellite', 'comet', 'alien', 'crystal'],
    palette: ['#ffd166', '#ef476f', '#06d6a0', '#a8dadc', '#f1fa8c', '#ff9f1c'],
  },
  {
    id: 'city', name: 'City Dusk', backdrop: 'skyline',
    sky: ['#3b2f63', '#f2a65a'], ground: '#4a4458', groundDark: '#37324a',
    accent: '#ffd166', kinds: ['building', 'lamp', 'car', 'window', 'sign', 'tree', 'bird', 'cloud'],
    palette: ['#ffd166', '#ef476f', '#4cc9f0', '#f9f7f3', '#06d6a0', '#ff9f1c'],
  },
  {
    id: 'forest', name: 'Pine Forest', backdrop: 'pines',
    sky: ['#cdeac0', '#f4ffe8'], ground: '#4e7a3a', groundDark: '#3c612c',
    accent: '#ffb703', kinds: ['pine', 'mushroom', 'owl', 'rock', 'flower', 'tent', 'firefly', 'stump'],
    palette: ['#ffb703', '#e76f51', '#ffffff', '#ff5d8f', '#8ecae6', '#f4a259'],
  },
  {
    id: 'desert', name: 'Desert Oasis', backdrop: 'dunes',
    sky: ['#ffe5b4', '#fff6e0'], ground: '#f2c879', groundDark: '#dda857',
    accent: '#2a9d8f', kinds: ['cactus', 'palm', 'sun', 'rock', 'camel', 'tent', 'flower', 'bird'],
    palette: ['#2a9d8f', '#e76f51', '#ffffff', '#ffb703', '#9b5de5', '#ef476f'],
  },
];

THEMES.push(
  {
    id: 'snow', name: 'Snow Village', backdrop: 'hills',
    sky: ['#a8d8f0', '#eef8ff'], ground: '#ffffff', groundDark: '#dbeefb',
    accent: '#e63946', kinds: ['house', 'pine', 'snowman', 'lamp', 'cloud', 'bird', 'rock', 'sled'],
    palette: ['#e63946', '#ffb703', '#2a9d8f', '#9b5de5', '#ff8fab', '#4cc9f0'],
  },
  {
    id: 'harbor', name: 'Busy Harbor', backdrop: 'waves',
    sky: ['#ffd9a0', '#fff3d6'], ground: '#2e86ab', groundDark: '#226a8a',
    accent: '#e76f51', kinds: ['boat', 'lighthouse', 'bird', 'cloud', 'fish', 'buoy', 'sun', 'crate'],
    palette: ['#e76f51', '#ffd166', '#ffffff', '#06d6a0', '#ef476f', '#4cc9f0'],
  },
  {
    id: 'autumn', name: 'Autumn Park', backdrop: 'hills',
    sky: ['#ffe0b5', '#fff6e8'], ground: '#d98e4a', groundDark: '#bc7434',
    accent: '#c1443c', kinds: ['tree', 'lamp', 'bench', 'bird', 'mushroom', 'rock', 'cloud', 'kite'],
    palette: ['#c1443c', '#ffb703', '#e76f51', '#9b5de5', '#ffffff', '#2a9d8f'],
  },
  {
    id: 'candy', name: 'Candy Lane', backdrop: 'hills',
    sky: ['#ffd6f2', '#fff0fa'], ground: '#a7e8bd', groundDark: '#83d3a2',
    accent: '#ff5d8f', kinds: ['lollipop', 'cupcake', 'house', 'cloud', 'flower', 'star', 'mushroom', 'bird'],
    palette: ['#ff5d8f', '#ffb703', '#4cc9f0', '#9b5de5', '#ffffff', '#06d6a0'],
  },
  {
    id: 'volcano', name: 'Volcano Island', backdrop: 'dunes',
    sky: ['#5c374c', '#f2a65a'], ground: '#6b4a3a', groundDark: '#54382c',
    accent: '#ff6b35', kinds: ['volcano', 'palm', 'rock', 'crystal', 'bird', 'cloud', 'flower', 'tent'],
    palette: ['#ff6b35', '#ffd166', '#ffffff', '#06d6a0', '#ef476f', '#4cc9f0'],
  },
  {
    id: 'moonbase', name: 'Moon Base', backdrop: 'stars',
    sky: ['#141a33', '#2e3a67'], ground: '#9aa3b8', groundDark: '#7c869c',
    accent: '#4cc9f0', kinds: ['dome', 'rocket', 'satellite', 'star', 'crystal', 'rover', 'flag', 'rock'],
    palette: ['#4cc9f0', '#ffd166', '#ffffff', '#ef476f', '#06d6a0', '#ff9f1c'],
  },
);

export const SCENES_PER_THEME = 5;
export const SCENE_COUNT = THEMES.length * SCENES_PER_THEME;

export function themeForScene(sceneIndex) {
  return THEMES[Math.floor(sceneIndex / SCENES_PER_THEME) % THEMES.length];
}
