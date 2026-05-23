import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: {
        inventories: {
          include: {
            warehouse: true,
          },
        },
      },
    });

    const formattedProducts = products.map((product) => {
      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        image: product.image,
        category: product.category,
        price: product.price,
        rarityTier: product.rarityTier,

        warehouses: product.inventories.map((inventory) => {
          const availableUnits =
            inventory.totalUnits -
            inventory.reservedUnits;

          let warehouseStatus = "green";

          if (availableUnits < 5) {
            warehouseStatus = "red";
          } else if (availableUnits < 10) {
            warehouseStatus = "amber";
          }

          return {
            warehouseId: inventory.warehouse.id,
            warehouseName: inventory.warehouse.name,

            totalUnits: inventory.totalUnits,
            reservedUnits: inventory.reservedUnits,
            availableUnits,

            warehouseStatus,
          };
        }),
      };
    });

    return NextResponse.json(formattedProducts);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to fetch products",
      },
      {
        status: 500,
      }
    );
  }
}
