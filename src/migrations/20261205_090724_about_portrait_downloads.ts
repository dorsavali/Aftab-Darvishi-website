import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_about\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`mobile_cycle_seconds\` numeric DEFAULT 3 NOT NULL,
  	\`english_label\` text DEFAULT 'En' NOT NULL,
  	\`persian_label\` text DEFAULT 'Fa' NOT NULL,
  	\`biography_english\` text,
  	\`biography_persian\` text,
  	\`biography_download_id\` integer,
  	\`interviews_heading\` text DEFAULT 'Latest Interviews',
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`biography_download_id\`) REFERENCES \`downloads\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_about\`("id", "mobile_cycle_seconds", "english_label", "persian_label", "biography_english", "biography_persian", "biography_download_id", "interviews_heading", "updated_at", "created_at") SELECT "id", "mobile_cycle_seconds", "english_label", "persian_label", "biography_english", "biography_persian", "biography_download_id", "interviews_heading", "updated_at", "created_at" FROM \`about\`;`)
  await db.run(sql`DROP TABLE \`about\`;`)
  await db.run(sql`ALTER TABLE \`__new_about\` RENAME TO \`about\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`about_biography_download_idx\` ON \`about\` (\`biography_download_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_about_portraits\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`admin_label\` text,
  	\`image_id\` integer NOT NULL,
  	\`credit\` text,
  	\`allow_download\` integer DEFAULT true,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_about_portraits\`("_order", "_parent_id", "id", "admin_label", "image_id", "credit", "allow_download") SELECT "_order", "_parent_id", "id", "admin_label", "image_id", "credit", true FROM \`about_portraits\`;`)
  await db.run(sql`DROP TABLE \`about_portraits\`;`)
  await db.run(sql`ALTER TABLE \`__new_about_portraits\` RENAME TO \`about_portraits\`;`)
  await db.run(sql`CREATE INDEX \`about_portraits_order_idx\` ON \`about_portraits\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_portraits_parent_id_idx\` ON \`about_portraits\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`about_portraits_image_idx\` ON \`about_portraits\` (\`image_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_about_portraits\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`admin_label\` text,
  	\`image_id\` integer,
  	\`credit\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`about\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_about_portraits\`("_order", "_parent_id", "id", "admin_label", "image_id", "credit") SELECT "_order", "_parent_id", "id", "admin_label", "image_id", "credit" FROM \`about_portraits\`;`)
  await db.run(sql`DROP TABLE \`about_portraits\`;`)
  await db.run(sql`ALTER TABLE \`__new_about_portraits\` RENAME TO \`about_portraits\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`about_portraits_order_idx\` ON \`about_portraits\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`about_portraits_parent_id_idx\` ON \`about_portraits\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`about_portraits_image_idx\` ON \`about_portraits\` (\`image_id\`);`)
  await db.run(sql`ALTER TABLE \`about\` ADD \`portraits_download_label\` text DEFAULT 'Download Portraits';`)
  await db.run(sql`ALTER TABLE \`about\` ADD \`portraits_download_id\` integer REFERENCES downloads(id);`)
  await db.run(sql`ALTER TABLE \`about\` ADD \`biography_download_label\` text DEFAULT 'Download Bio';`)
  await db.run(sql`CREATE INDEX \`about_portraits_download_idx\` ON \`about\` (\`portraits_download_id\`);`)
}
