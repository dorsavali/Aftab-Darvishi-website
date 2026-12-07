import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`news_concerts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`date\` text NOT NULL,
  	\`title\` text NOT NULL,
  	\`performers\` text,
  	\`venue\` text,
  	\`ticket_label\` text,
  	\`ticket_url\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`news\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`news_concerts_order_idx\` ON \`news_concerts\` (\`_order\`);`)
  await db.run(
    sql`CREATE INDEX \`news_concerts_parent_id_idx\` ON \`news_concerts\` (\`_parent_id\`);`,
  )
  await db.run(sql`CREATE TABLE \`news_press\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`date\` text NOT NULL,
  	\`image_id\` integer NOT NULL,
  	\`summary\` text NOT NULL,
  	\`body\` text NOT NULL,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`news\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`news_press_order_idx\` ON \`news_press\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`news_press_parent_id_idx\` ON \`news_press\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`news_press_image_idx\` ON \`news_press\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`news\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`concerts_heading\` text DEFAULT 'Concerts' NOT NULL,
  	\`press_heading\` text DEFAULT 'Press & Interviews' NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`news_concerts\`;`)
  await db.run(sql`DROP TABLE \`news_press\`;`)
  await db.run(sql`DROP TABLE \`news\`;`)
}
