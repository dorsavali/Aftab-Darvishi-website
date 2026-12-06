import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`about_portraits\` ADD COLUMN \`display_image_id\` integer REFERENCES \`media\`(\`id\`) ON DELETE SET NULL;`)
  await db.run(sql`CREATE INDEX \`about_portraits_display_image_idx\` ON \`about_portraits\` (\`display_image_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`about_portraits_display_image_idx\`;`)
  await db.run(sql`ALTER TABLE \`about_portraits\` DROP COLUMN \`display_image_id\`;`)
}
