ALTER TABLE `intake_sessions` ADD `delivery_version` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `intake_sessions` ADD `payload_hash` text;--> statement-breakpoint
ALTER TABLE `intake_sessions` ADD `submitted_at` text;--> statement-breakpoint
ALTER TABLE `intake_sessions` ADD `email_sent_at` integer;--> statement-breakpoint
ALTER TABLE `intake_sessions` ADD `email_lease_until` integer DEFAULT 0 NOT NULL;