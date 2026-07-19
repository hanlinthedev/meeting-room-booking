import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "./generated/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
	throw new Error("DATABASE_URL is not defined.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const seedUsers = [
	{
		id: "d2ef7466-5413-48de-8ded-d8aae59a70a1",
		name: "Alice Admin",
		role: Role.ADMIN,
	},
	{
		id: "f2a10d8d-3c70-47ab-903a-ad401e817151",
		name: "Kagura Owner",
		role: Role.OWNER,
	},
	{
		id: "bd04369b-226f-4f1c-8f9b-89927398c952",
		name: "Zetian User",
		role: Role.USER,
	},
	{
		id: "f4caa7da-d225-4205-aee0-c85cf5cd64c3",
		name: "Selena User",
		role: Role.USER,
	},
];

async function main(): Promise<void> {
	for (const user of seedUsers) {
		await prisma.user.upsert({
			where: { id: user.id },
			update: {
				name: user.name,
				role: user.role,
			},
			create: user,
		});
	}

	console.log("Production seed completed.");
}

main()
	.catch((error: unknown) => {
		console.error("Failed to seed database:", error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
