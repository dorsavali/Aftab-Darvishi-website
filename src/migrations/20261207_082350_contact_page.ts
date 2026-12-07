import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`contact\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`email_label\` text DEFAULT 'Contact via email:' NOT NULL,
  	\`email\` text NOT NULL,
  	\`publisher_label\` text DEFAULT 'Contact publisher:' NOT NULL,
  	\`publisher_email\` text NOT NULL,
  	\`portrait_image_id\` integer,
  	\`landscape_image_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`portrait_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`landscape_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(
    sql`CREATE INDEX \`contact_portrait_image_idx\` ON \`contact\` (\`portrait_image_id\`);`,
  )
  await db.run(
    sql`CREATE INDEX \`contact_landscape_image_idx\` ON \`contact\` (\`landscape_image_id\`);`,
  )
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`contact\`;`)
}
