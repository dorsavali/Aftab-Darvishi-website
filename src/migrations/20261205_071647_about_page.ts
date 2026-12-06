import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`downloads\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text NOT NULL,
  	\`description\` text,
  	\`_objectkey\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric
  );
  `)
  await db.run(sql`CREATE INDEX \`downloads_updated_at_idx\` ON \`downloads\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`downloads_created_at_idx\` ON \`downloads\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`downloads_filename_idx\` ON \`downloads\` (\`filename\`);`)
  await db.run(sql`CREATE TABLE \`about_hero_images\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`admin_label\` text,
	\`image_id\` integer NOT NULL,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(
    sql`CREATE INDEX \`about_hero_images_order_idx\` ON \`about_hero_images\` (\`_order\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`about_hero_images_parent_id_idx\` ON \`about_hero_images\` (\`_parent_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`about_hero_images_image_idx\` ON \`about_hero_images\` (\`image_id\`);`,
  )
  await db.run(sql`CREATE TABLE \`about_portraits\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`admin_label\` text,
  	\`image_id\` integer NOT NULL,
  	\`credit\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`about_portraits_order_idx\` ON \`about_portraits\` (\`_order\`);`)
  await db.run(
    sql`CREATE INDEX \`about_portraits_parent_id_idx\` ON \`about_portraits\` (\`_parent_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`about_portraits_image_idx\` ON \`about_portraits\` (\`image_id\`);`,
  )
  await db.run(sql`CREATE TABLE \`about_interviews\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`admin_label\` text,
	\`image_id\` integer,
  	\`title\` text,
  	\`text\` text,
  	\`link\` text,
  	\`new_tab\` integer DEFAULT true,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(
    sql`CREATE INDEX \`about_interviews_order_idx\` ON \`about_interviews\` (\`_order\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`about_interviews_parent_id_idx\` ON \`about_interviews\` (\`_parent_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`about_interviews_image_idx\` ON \`about_interviews\` (\`image_id\`);`,
  )
  await db.run(sql`CREATE TABLE \`about\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`mobile_cycle_seconds\` numeric DEFAULT 3 NOT NULL,
  	\`english_label\` text DEFAULT 'En' NOT NULL,
  	\`persian_label\` text DEFAULT 'Fa' NOT NULL,
  	\`biography_english\` text,
  	\`biography_persian\` text,
  	\`portraits_download_label\` text DEFAULT 'Download Portraits',
  	\`portraits_download_id\` integer,
  	\`biography_download_label\` text DEFAULT 'Download Bio',
  	\`biography_download_id\` integer,
  	\`interviews_heading\` text DEFAULT 'Latest Interviews',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`portraits_download_id\`) REFERENCES \`downloads\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`biography_download_id\`) REFERENCES \`downloads\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(
    sql`CREATE INDEX \`about_portraits_download_idx\` ON \`about\` (\`portraits_download_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`about_biography_download_idx\` ON \`about\` (\`biography_download_id\`);`,
  )
  await db.run(
    sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`downloads_id\` integer REFERENCES downloads(id);`,
  )
  await db.run(
    sql`CREATE INDEX \`payload_locked_documents_rels_downloads_id_idx\` ON \`payload_locked_documents_rels\` (\`downloads_id\`);`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`about_hero_images\`;`)
  await db.run(sql`DROP TABLE \`about_portraits\`;`)
  await db.run(sql`DROP TABLE \`about_interviews\`;`)
  await db.run(sql`DROP TABLE \`about\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`users_id\` integer,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(
    sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "users_id", "media_id") SELECT "id", "order", "parent_id", "path", "users_id", "media_id" FROM \`payload_locked_documents_rels\`;`,
  )
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(
    sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`,
  )
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(
    sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`,
  )
  await db.run(sql`DROP TABLE \`downloads\`;`)
}
