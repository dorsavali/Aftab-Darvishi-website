import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(news_press);`)
  if (!columns.some(({ name }) => name === 'link_label')) {
    await db.run(sql`ALTER TABLE \`news_press\` ADD \`link_label\` text;`)
  }
  if (!columns.some(({ name }) => name === 'link_url')) {
    await db.run(sql`ALTER TABLE \`news_press\` ADD \`link_url\` text;`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`news_press\` DROP COLUMN \`link_url\`;`)
  await db.run(sql`ALTER TABLE \`news_press\` DROP COLUMN \`link_label\`;`)
}
