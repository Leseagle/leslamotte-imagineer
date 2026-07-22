CREATE TABLE `nav_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`navKey` varchar(100) NOT NULL,
	`label` varchar(100) NOT NULL,
	`visible` boolean NOT NULL DEFAULT true,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `nav_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `nav_settings_navKey_unique` UNIQUE(`navKey`)
);
