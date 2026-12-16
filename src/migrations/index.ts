import * as migration_20260918_151419_initial from './20260918_151419_initial'
import * as migration_20261201_200945_home from './20261201_200945_home'
import * as migration_20261201_201449_home_video_upload from './20261201_201449_home_video_upload'
import * as migration_20261201_205008_home_soundcloud from './20261201_205008_home_soundcloud'
import * as migration_20261201_205907_home_track_card from './20261201_205907_home_track_card'
import * as migration_20261202_191434_home_cards from './20261202_191434_home_cards'
import * as migration_20261205_071647_about_page from './20261205_071647_about_page'
import * as migration_20261205_090724_about_portrait_downloads from './20261205_090724_about_portrait_downloads'
import * as migration_20261205_103159_about_download_link_labels from './20261205_103159_about_download_link_labels'
import * as migration_20261206_082609_about_portrait_display_image from './20261206_082609_about_portrait_display_image'
import * as migration_20261206_141418_works_global from './20261206_141418_works_global'
import * as migration_20261206_185645_works_listen_provider from './20261206_185645_works_listen_provider'
import * as migration_20261206_200356_works_remove_extra_fields from './20261206_200356_works_remove_extra_fields'
import * as migration_20261207_082350_contact_page from './20261207_082350_contact_page'
import * as migration_20261207_085953_news_page from './20261207_085953_news_page'
import * as migration_20261208_082331_discography_page from './20261208_082331_discography_page'
import * as migration_20261208_150000_work_request_score_label from './20261208_150000_work_request_score_label'
import * as migration_20261208_170000_contact_custom_card from './20261208_170000_contact_custom_card'
import * as migration_20261210_080000_work_program_note from './20261210_080000_work_program_note'
import * as migration_20261212_150000_news_press_link from './20261212_150000_news_press_link'
import * as migration_20261213_100000_home_audio_source from './20261213_100000_home_audio_source'
import * as migration_20261216_150000_home_tablet_column from './20261216_150000_home_tablet_column'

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
  {
    up: migration_20261205_071647_about_page.up,
    down: migration_20261205_071647_about_page.down,
    name: '20261205_071647_about_page',
  },
  {
    up: migration_20261205_090724_about_portrait_downloads.up,
    down: migration_20261205_090724_about_portrait_downloads.down,
    name: '20261205_090724_about_portrait_downloads',
  },
  {
    up: migration_20261205_103159_about_download_link_labels.up,
    down: migration_20261205_103159_about_download_link_labels.down,
    name: '20261205_103159_about_download_link_labels',
  },
  {
    up: migration_20261206_082609_about_portrait_display_image.up,
    down: migration_20261206_082609_about_portrait_display_image.down,
    name: '20261206_082609_about_portrait_display_image',
  },
  {
    up: migration_20261206_141418_works_global.up,
    down: migration_20261206_141418_works_global.down,
    name: '20261206_141418_works_global',
  },
  {
    up: migration_20261206_185645_works_listen_provider.up,
    down: migration_20261206_185645_works_listen_provider.down,
    name: '20261206_185645_works_listen_provider',
  },
  {
    up: migration_20261206_200356_works_remove_extra_fields.up,
    down: migration_20261206_200356_works_remove_extra_fields.down,
    name: '20261206_200356_works_remove_extra_fields',
  },
  {
    up: migration_20261207_082350_contact_page.up,
    down: migration_20261207_082350_contact_page.down,
    name: '20261207_082350_contact_page',
  },
  {
    up: migration_20261207_085953_news_page.up,
    down: migration_20261207_085953_news_page.down,
    name: '20261207_085953_news_page',
  },
  {
    up: migration_20261208_082331_discography_page.up,
    down: migration_20261208_082331_discography_page.down,
    name: '20261208_082331_discography_page',
  },
  {
    up: migration_20261208_150000_work_request_score_label.up,
    down: migration_20261208_150000_work_request_score_label.down,
    name: '20261208_150000_work_request_score_label',
  },
  {
    up: migration_20261208_170000_contact_custom_card.up,
    down: migration_20261208_170000_contact_custom_card.down,
    name: '20261208_170000_contact_custom_card',
  },
  {
    up: migration_20261210_080000_work_program_note.up,
    down: migration_20261210_080000_work_program_note.down,
    name: '20261210_080000_work_program_note',
  },
  {
    up: migration_20261212_150000_news_press_link.up,
    down: migration_20261212_150000_news_press_link.down,
    name: '20261212_150000_news_press_link',
  },
  {
    up: migration_20261213_100000_home_audio_source.up,
    down: migration_20261213_100000_home_audio_source.down,
    name: '20261213_100000_home_audio_source',
  },
  {
    up: migration_20261216_150000_home_tablet_column.up,
    down: migration_20261216_150000_home_tablet_column.down,
    name: '20261216_150000_home_tablet_column',
  },
]
