import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(home);`)
  if (!columns.some(({ name }) => name === 'audio_source')) {
    await db.run(sql`ALTER TABLE \`home\` ADD \`audio_source\` text DEFAULT 'separate' NOT NULL;`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home\` DROP COLUMN \`audio_source\`;`)
}
