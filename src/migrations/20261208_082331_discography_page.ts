import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`discography_albums\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`year\` numeric NOT NULL,
  	\`artists\` text NOT NULL,
  	\`category\` text NOT NULL,
  	\`cover_image_id\` integer NOT NULL,
  	\`featured\` text,
  	\`publisher\` text,
  	\`purchase_url\` text,
  	\`spotify_url\` text,
  	\`apple_music_url\` text,
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`discography\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(
    sql`CREATE INDEX \`discography_albums_order_idx\` ON \`discography_albums\` (\`_order\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`discography_albums_parent_id_idx\` ON \`discography_albums\` (\`_parent_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`discography_albums_cover_image_idx\` ON \`discography_albums\` (\`cover_image_id\`);`,
  )
  await db.run(sql`CREATE TABLE \`discography\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`discography_albums\`;`)
  await db.run(sql`DROP TABLE \`discography\`;`)
}
