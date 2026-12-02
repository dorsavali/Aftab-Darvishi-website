import * as migration_20260918_151419_initial from './20260918_151419_initial'
import * as migration_20261201_200945_home from './20261201_200945_home'
import * as migration_20261201_201449_home_video_upload from './20261201_201449_home_video_upload'
import * as migration_20261201_205008_home_soundcloud from './20261201_205008_home_soundcloud'
import * as migration_20261201_205907_home_track_card from './20261201_205907_home_track_card'
import * as migration_20261202_191434_home_cards from './20261202_191434_home_cards'

export const migrations = [
  {
    up: migration_20260918_151419_initial.up,
    down: migration_20260918_151419_initial.down,
    name: '20260918_151419_initial',
  },
  {
    up: migration_20261201_200945_home.up,
    down: migration_20261201_200945_home.down,
    name: '20261201_200945_home',
  },
  {
    up: migration_20261201_201449_home_video_upload.up,
    down: migration_20261201_201449_home_video_upload.down,
    name: '20261201_201449_home_video_upload',
  },
  {
    up: migration_20261201_205008_home_soundcloud.up,
    down: migration_20261201_205008_home_soundcloud.down,
    name: '20261201_205008_home_soundcloud',
  },
  {
    up: migration_20261201_205907_home_track_card.up,
    down: migration_20261201_205907_home_track_card.down,
    name: '20261201_205907_home_track_card',
  },
  {
    up: migration_20261202_191434_home_cards.up,
    down: migration_20261202_191434_home_cards.down,
    name: '20261202_191434_home_cards',
  },
]
