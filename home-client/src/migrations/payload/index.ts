import * as migration_20251022_071250 from './20251022_071250';
import * as migration_20251027_070924 from './20251027_070924';
import * as migration_20251027_131609 from './20251027_131609';
import * as migration_20251029_091322 from './20251029_091322';
import * as migration_20251103_063658 from './20251103_063658';
import * as migration_20251103_101804 from './20251103_101804';
import * as migration_20251110_115234 from './20251110_115234';
import * as migration_20251113_091430 from './20251113_091430';
import * as migration_20251114_053139 from './20251114_053139';
import * as migration_20251114_064608 from './20251114_064608';
import * as migration_20251114_075055 from './20251114_075055';
import * as migration_20251203_082205 from './20251203_082205';
import * as migration_20251211_094530 from './20251211_094530';
import * as migration_20251230_032752 from './20251230_032752';

export const migrations = [
  {
    up: migration_20251022_071250.up,
    down: migration_20251022_071250.down,
    name: '20251022_071250',
  },
  {
    up: migration_20251027_070924.up,
    down: migration_20251027_070924.down,
    name: '20251027_070924',
  },
  {
    up: migration_20251027_131609.up,
    down: migration_20251027_131609.down,
    name: '20251027_131609',
  },
  {
    up: migration_20251029_091322.up,
    down: migration_20251029_091322.down,
    name: '20251029_091322',
  },
  {
    up: migration_20251103_063658.up,
    down: migration_20251103_063658.down,
    name: '20251103_063658',
  },
  {
    up: migration_20251103_101804.up,
    down: migration_20251103_101804.down,
    name: '20251103_101804',
  },
  {
    up: migration_20251110_115234.up,
    down: migration_20251110_115234.down,
    name: '20251110_115234',
  },
  {
    up: migration_20251113_091430.up,
    down: migration_20251113_091430.down,
    name: '20251113_091430',
  },
  {
    up: migration_20251114_053139.up,
    down: migration_20251114_053139.down,
    name: '20251114_053139',
  },
  {
    up: migration_20251114_064608.up,
    down: migration_20251114_064608.down,
    name: '20251114_064608',
  },
  {
    up: migration_20251114_075055.up,
    down: migration_20251114_075055.down,
    name: '20251114_075055',
  },
  {
    up: migration_20251203_082205.up,
    down: migration_20251203_082205.down,
    name: '20251203_082205',
  },
  {
    up: migration_20251211_094530.up,
    down: migration_20251211_094530.down,
    name: '20251211_094530',
  },
  {
    up: migration_20251230_032752.up,
    down: migration_20251230_032752.down,
    name: '20251230_032752'
  },
];
