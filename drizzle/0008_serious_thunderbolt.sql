CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`stripeSessionId` varchar(255) NOT NULL,
	`userId` int,
	`customerEmail` varchar(320) NOT NULL,
	`customerName` varchar(255),
	`productId` varchar(100) NOT NULL,
	`productName` varchar(255) NOT NULL,
	`quantity` int NOT NULL DEFAULT 1,
	`amountTotal` int NOT NULL,
	`currency` varchar(10) NOT NULL DEFAULT 'usd',
	`paymentStatus` varchar(50) NOT NULL DEFAULT 'paid',
	`cardBrand` varchar(50),
	`cardLast4` varchar(4),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_stripeSessionId_unique` UNIQUE(`stripeSessionId`)
);
