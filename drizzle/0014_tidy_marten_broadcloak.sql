CREATE TABLE `media_kit_assets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`category` enum('headshot','logo','bio','press-release','other') NOT NULL DEFAULT 'other',
	`description` text,
	`fileUrl` varchar(1024) NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`fileType` varchar(100),
	`thumbnailUrl` varchar(1024),
	`sortOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `media_kit_assets_id` PRIMARY KEY(`id`)
);
