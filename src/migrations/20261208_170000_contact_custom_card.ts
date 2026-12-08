import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(contact);`)
  if (!columns.some(({ name }) => name === 'custom_card_title')) {
    await db.run(sql`ALTER TABLE \`contact\` ADD \`custom_card_title\` text;`)
  }
  if (!columns.some(({ name }) => name === 'custom_card_url')) {
    await db.run(sql`ALTER TABLE \`contact\` ADD \`custom_card_url\` text;`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`contact\` DROP COLUMN \`custom_card_url\`;`)
  await db.run(sql`ALTER TABLE \`contact\` DROP COLUMN \`custom_card_title\`;`)
}
