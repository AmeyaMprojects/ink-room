// The one list to edit. Add a project here and it shows up as a cartridge (generative),
// a zine (template) and a card in the index. `poster` is a still shown before the live piece loads.
export const PROJECTS = [
  { id: 'fathom', title: 'Fathom', kind: 'generative', color: '#2a6f8f',
    url: 'https://ameyamprojects.github.io/fathom-aquarium-claude/', poster: 'img/posters/fathom.jpg',
    text: 'A glowing point-cloud aquarium. Living food web, time-of-day dial, ambient sound.',
    tags: ['p5.js', 'p5.sound', 'food web'] },
  { id: 'bloom', title: 'Bloom Field', kind: 'generative', color: '#e2457a',
    url: 'https://ameyamprojects.github.io/bloom-field-site-claude/', poster: 'img/posters/bloom.jpg',
    text: 'A loud pink and orange meadow of hand-painted flowers, bending in the wind.',
    tags: ['p5.js', 'canvas atlas', '66 flowers'] },
  { id: 'orrery', title: 'Orrery', kind: 'generative', color: '#5b3fa8',
    url: 'https://ameyamprojects.github.io/space-aquarium-site-claude/', poster: 'img/posters/orrery.jpg',
    text: 'Deep space: a nebula, drifting worlds and a black hole you can drag.',
    tags: ['p5.js', 'curl noise', 'sound'] },
  { id: 'cities', title: 'Night Cities', kind: 'generative', color: '#c98a1b',
    url: 'https://ameyamprojects.github.io/night-cities-site-claude/', poster: 'img/posters/cities.jpg',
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
  photo: { label: 'Photos', team: '#9a9184', ink: '#fff', soon: true },
};

export const LINKS = {
  cv: 'https://ameyamprojects.github.io/',
  hi: 'mailto:hello@example.com', // placeholder until Ameya picks a contact
};
