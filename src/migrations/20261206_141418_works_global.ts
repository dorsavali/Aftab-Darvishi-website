import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`works_works_featured_videos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`admin_label\` text,
  	\`source\` text NOT NULL,
  	\`url\` text,
  	\`file_id\` integer,
  	\`thumbnail_id\` integer NOT NULL,
  	FOREIGN KEY (\`file_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`thumbnail_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`works_works\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`works_works_featured_videos_order_idx\` ON \`works_works_featured_videos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`works_works_featured_videos_parent_id_idx\` ON \`works_works_featured_videos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`works_works_featured_videos_file_idx\` ON \`works_works_featured_videos\` (\`file_id\`);`)
  await db.run(sql`CREATE INDEX \`works_works_featured_videos_thumbnail_idx\` ON \`works_works_featured_videos\` (\`thumbnail_id\`);`)
  await db.run(sql`CREATE TABLE \`works_works\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`work_id\` text NOT NULL,
  	\`title\` text NOT NULL,
  	\`year\` numeric NOT NULL,
  	\`revised_year\` numeric,
  	\`category\` text NOT NULL,
  	\`duration\` text,
  	\`cover_image_id\` integer,
  	\`program_note\` text,
  	\`instrumentation\` text,
  	\`performers\` text,
  	\`commissioner\` text,
  	\`publisher\` text,
  	\`premiere_date\` text,
  	\`premiere_venue\` text,
  	\`request_score_method\` text,
  	\`request_score_publisher_url\` text,
  	\`request_score_email_to\` text,
  	\`request_score_email_subject\` text,
  	\`request_score_email_body\` text,
  	\`linked_recording\` text,
  	\`external_link_url\` text,
  	\`external_link_button_name\` text,
  	\`display_order\` numeric,
  	\`visible\` integer DEFAULT true,
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`works\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`works_works_order_idx\` ON \`works_works\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`works_works_parent_id_idx\` ON \`works_works\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`works_works_cover_image_idx\` ON \`works_works\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE TABLE \`works\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`works_works_featured_videos\`;`)
  await db.run(sql`DROP TABLE \`works_works\`;`)
  await db.run(sql`DROP TABLE \`works\`;`)
}
