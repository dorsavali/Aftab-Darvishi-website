import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const columns = await db.all<{ name: string }>(sql`PRAGMA table_info(works_works);`)
  if (!columns.some(({ name }) => name === 'program_note_title')) {
    await db.run(
      sql`ALTER TABLE \`works_works\` ADD \`program_note_title\` text DEFAULT 'Program note';`,
    )
  }
  if (!columns.some(({ name }) => name === 'program_note')) {
    await db.run(sql`ALTER TABLE \`works_works\` ADD \`program_note\` text;`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`works_works\` DROP COLUMN \`program_note\`;`)
  await db.run(sql`ALTER TABLE \`works_works\` DROP COLUMN \`program_note_title\`;`)
}
