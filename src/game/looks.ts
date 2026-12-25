import { HOUSES } from './data.ts';

/** What he has become at each place, from the city on. Pictures are look_<place> and mini_<place>. */
export const LOOKS: Record<string, { title: string; line: string }> = {
  basement: { title: 'Where it started', line: 'Day one. Grandma made soup.' },
  city: { title: 'The Mayor', line: 'Closed the laptop. The key opens every door in town, including yours.' },
  harbour: { title: 'The Harbour Captain', line: 'Has never sailed anything. The seagull is on payroll.' },
  downtown: { title: 'The Skyline Baron', line: 'It is 30 degrees out. The coat stays on.' },
  country: { title: 'The King', line: 'Crowned himself. The sceptre takes selfies.' },
  farmbelt: { title: 'The Tractor King', line: 'Down to earth. The throne does 40 km/h.' },
  capital: { title: 'The Supreme Larper', line: 'Twelve medals. One is for attendance.' },
  world: { title: 'Emperor of Earth', line: 'The throne flies now. The old one kept touching the floor.' },
  seas: { title: 'Lord of the Seas', line: 'The whale has equity.' },
  orbit: { title: 'The Golden Astronaut', line: 'One small step, eleven takes.' },
  galaxy: { title: 'The Star King', line: 'The robe is an actual nebula. Dry clean only.' },
  spiral: { title: 'The Galactic Landlord', line: 'Walking is for tenants.' },
  core: { title: 'The Black Hole Sultan', line: 'Turned solid gold. His doctor has questions.' },
  universe: { title: 'The One Who Owns It All', line: 'Technically a constellation now.' },
  edge: { title: 'Retired Deity', line: 'Nothing left to look at, so he put a deck there.' },
  outside: { title: 'You, Again', line: 'He owns everything there is. Grandma still made soup.' },
};

export const FIRST_LOOK = HOUSES.findIndex((h) => h.id === 'city');

/** The album so far: day one, then every place from the city up to this one. */
export const album = (house: number) => [HOUSES[0], ...HOUSES.slice(FIRST_LOOK, house + 1)];
