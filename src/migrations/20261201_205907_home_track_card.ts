import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home\` ADD \`track_link\` text;`)
  await db.run(sql`ALTER TABLE \`home\` ADD \`audio_subtitle\` text;`)
  await db.run(sql`ALTER TABLE \`home\` ADD \`show_audio_card\` integer DEFAULT true;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home\` DROP COLUMN \`track_link\`;`)
  await db.run(sql`ALTER TABLE \`home\` DROP COLUMN \`audio_subtitle\`;`)
  await db.run(sql`ALTER TABLE \`home\` DROP COLUMN \`show_audio_card\`;`)
}
