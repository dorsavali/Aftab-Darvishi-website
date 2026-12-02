import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`home_cards\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`admin_label\` text,
    \`image_id\` integer,
    \`title\` text,
    \`text\` text,
    \`link_label\` text,
    \`link_url\` text,
    \`link_new_tab\` integer DEFAULT false,
    \`desktop_column\` text,
    FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_cards_order_idx\` ON \`home_cards\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_cards_parent_id_idx\` ON \`home_cards\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_cards_image_idx\` ON \`home_cards\` (\`image_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`home_cards\`;`)
}
