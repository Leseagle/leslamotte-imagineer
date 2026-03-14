CREATE TABLE `film_inquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100) NOT NULL,
	`company` varchar(255),
	`email` varchar(320) NOT NULL,
	`website` varchar(500),
	`message` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `film_inquiries_id` PRIMARY KEY(`id`)
);
