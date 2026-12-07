import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`works_works_featured_videos\` DROP COLUMN \`admin_label\`;`)
  await db.run(sql`ALTER TABLE \`works_works\` DROP COLUMN \`program_note\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`works_works_featured_videos\` ADD \`admin_label\` text;`)
  await db.run(sql`ALTER TABLE \`works_works\` ADD \`program_note\` text;`)
}
