import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(about);`)
  if (!columns.some(({ name }) => name === 'portraits_download_label')) {
    await db.run(sql`ALTER TABLE \`about\` ADD \`portraits_download_label\` text DEFAULT 'Download Portraits';`)
  }
  if (!columns.some(({ name }) => name === 'biography_download_label')) {
    await db.run(sql`ALTER TABLE \`about\` ADD \`biography_download_label\` text DEFAULT 'Download Bio';`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`about\` DROP COLUMN \`portraits_download_label\`;`)
  await db.run(sql`ALTER TABLE \`about\` DROP COLUMN \`biography_download_label\`;`)
}
