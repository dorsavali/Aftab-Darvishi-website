import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(home_cards);`)
  if (!columns.some(({ name }) => name === 'tablet_column')) {
    await db.run(sql`ALTER TABLE \`home_cards\` ADD \`tablet_column\` text DEFAULT 'auto';`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home_cards\` DROP COLUMN \`tablet_column\`;`)
}
