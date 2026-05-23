import { PrismaClient, RarityTier } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.inventory.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();

  const products = await prisma.product.createMany({
    data: [
      {
        name: "Nike Phantom Eclipse",
        slug: "nike-phantom-eclipse",
        description: "Stealth black futuristic sneaker.",
        image: "/sneakers/eclipse.png",
        category: "Sneakers",
        price: 299,
        rarityTier: RarityTier.GRAIL,
      },
      {
        name: "Adidas Neon Runner",
        slug: "adidas-neon-runner",
        description: "High-energy neon streetwear runner.",
        image: "/sneakers/neon-runner.png",
        category: "Sneakers",
        price: 199,
        rarityTier: RarityTier.RARE,
      },
      {
        name: "Puma Velocity X",
        slug: "puma-velocity-x",
        description: "Lightweight velocity performance sneaker.",
        image: "/sneakers/velocity-x.png",
        category: "Sneakers",
        price: 149,
        rarityTier: RarityTier.COMMON,
      },
    ],
  });

  await prisma.warehouse.createMany({
    data: [
      {
        name: "North Hub",
        city: "Delhi",
        region: "North India",
        priorityScore: 9,
      },
      {
        name: "South Hub",
        city: "Bangalore",
        region: "South India",
        priorityScore: 8,
      },
      {
        name: "West Hub",
        city: "Mumbai",
        region: "West India",
        priorityScore: 7,
      },
    ],
  });

  const allProducts = await prisma.product.findMany();
  const allWarehouses = await prisma.warehouse.findMany();

  for (const product of allProducts) {
    for (const warehouse of allWarehouses) {
      await prisma.inventory.create({
        data: {
          productId: product.id,
          warehouseId: warehouse.id,
          totalUnits: Math.floor(Math.random() * 20) + 5,
          reservedUnits: 0,
        },
      });
    }
  }

  console.log("🌱 Database seeded successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });