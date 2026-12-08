import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(works_works);`)
  if (!columns.some(({ name }) => name === 'request_score_label')) {
    await db.run(
      sql`ALTER TABLE \`works_works\` ADD \`request_score_label\` text DEFAULT 'Request Score';`,
    )
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`works_works\` DROP COLUMN \`request_score_label\`;`)
}
