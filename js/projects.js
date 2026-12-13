// The one list to edit. Add a project here and it shows up as a cartridge (generative),
// a zine (template) and a card in the index. `poster` is a still shown before the live piece loads.
export const PROJECTS = [
  { id: 'fathom', title: 'Fathom', kind: 'generative', color: '#2a6f8f',
    url: 'https://ameyamprojects.github.io/fathom-aquarium/', poster: 'img/posters/fathom.jpg',
    text: 'A glowing point-cloud aquarium. Living food web, time-of-day dial, ambient sound.',
    tags: ['p5.js', 'p5.sound', 'food web'] },
  { id: 'bloom', title: 'Bloom Field', kind: 'generative', color: '#e2457a',
    url: 'https://ameyamprojects.github.io/bloom-field/', poster: 'img/posters/bloom.jpg',
    text: 'A loud pink and orange meadow of hand-painted flowers, bending in the wind.',
    tags: ['p5.js', 'canvas atlas', '66 flowers'] },
  { id: 'orrery', title: 'Orrery', kind: 'generative', color: '#5b3fa8',
    url: 'https://ameyamprojects.github.io/space-aquarium/', poster: 'img/posters/orrery.jpg',
    text: 'Deep space: a nebula, drifting worlds and a black hole you can drag.',
    tags: ['p5.js', 'curl noise', 'sound'] },
  { id: 'cities', title: 'Night Cities', kind: 'generative', color: '#c98a1b',
    url: 'https://ameyamprojects.github.io/night-cities/', poster: 'img/posters/cities.jpg',
    text: 'Mumbai, Tokyo, New York and Paris at night. Windows flick on, traffic crawls.',
    tags: ['p5.js', '4 cities', 'sound'] },
  { id: 'prom', title: 'Prom?', kind: 'template', color: '#f0b8c8', url: null, poster: null,
    text: '"a question, four letters long". A template for asking someone something big.', tags: ['one-pager'] },
  { id: 'recipe', title: 'Recipe Binder', kind: 'template', color: '#9fc28a', url: null, poster: null,
    text: "Mom's Recipe Binder. A warm template for a family's recipes.", tags: ['recipes'] },
  { id: 'diary', title: 'Diary', kind: 'template', color: '#d8c7a3', url: null, poster: null,
    text: 'A locked personal diary with a soft editorial design.', tags: ['React', 'blog'] },
];

export const KINDS = {
  generative: { label: 'Generative', team: '#ffc72c', ink: '#1c1a17' },
  template: { label: 'Templates', team: '#1d428a', ink: '#f1ebdd' },
  photo: { label: 'Photos', team: '#9a9184', ink: '#fff' },
};

// Photographs: shown as prints. src is the full-size file, thumb the small one for grids and the room wall.
const ph = (id, caption, alt) => ({ id, caption, alt, src: `img/photos/${id}.jpg`, thumb: `img/photos/${id}-s.jpg` });
export const PHOTOS = [
  ph('thumbs-up', 'thumbs up', 'Instant-film portrait in an orange t-shirt, giving a thumbs up against a cream wall.'),
  ph('point-and-shoot', 'point & shoot', 'Instant-film portrait in a red t-shirt, one eye hidden behind a small silver point-and-shoot camera.'),
  ph('pink-hood', 'pink hood', 'A figure in a white hooded suit glowing magenta against black, the face half lost in shadow.'),
  ph('mirror', 'mirror, flowers', 'Self-portrait in a store mirror with the camera raised, framed by red and orange artificial flowers.'),
  ph('aviators', 'aviators', 'Portrait in blue mirrored aviators and a black t-shirt, leaning back against a wooden booth.'),
  ph('flower-aisle', 'yellow aisle', 'Bins of yellow artificial poppies in front of pink, cream and crimson flowers under warm store light.'),
  ph('roses', 'peach & white', 'A wall of peach and white artificial roses with small white star flowers, lit warm.'),
  ph('hill-sunburst', 'sunburst', 'The sun breaking into rays over hazy hills, seen from a rocky hilltop with one small tree on the ridge.'),
  ph('green-river', 'green water', 'Still emerald river water mirroring a forested cliff, the edge of a wooden boat in the corner.'),
  ph('ridge-sunset', 'last light', 'A red sun setting between hills, framed by a lichen-covered boulder and a grassy, rocky slope.'),
  ph('falls', 'the falls', 'A waterfall stepping down through dark rock ledges into a narrow gorge, jungle above.'),
];

export const LINKS = {
  cv: 'https://ameyamprojects.github.io/',
  hi: 'mailto:hello@example.com', // placeholder until Ameya picks a contact
};
