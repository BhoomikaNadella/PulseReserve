import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { acquireLock, releaseLock } from "@/lib/lock";

const reservationSchema = z.object({
  productId: z.string(),
  warehouseId: z.string(),
  quantity: z.number().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parsed =
      reservationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request body",
        },
        {
          status: 400,
        }
      );
    }

    const {
      productId,
      warehouseId,
      quantity,
    } = parsed.data;

    const lockKey = `lock:reservation:${productId}:${warehouseId}`;

    const lockAcquired =
      await acquireLock(lockKey, 10);

    if (!lockAcquired) {
      return NextResponse.json(
        {
          error:
            "Another reservation is processing",
        },
        {
          status: 423,
        }
      );
    }

    try {
      const result =
        await prisma.$transaction(async (tx) => {

          const inventory =
            await tx.inventory.findUnique({
              where: {
                productId_warehouseId: {
                  productId,
                  warehouseId,
                },
              },
            });

          if (!inventory) {
            return {
              error: "Inventory not found",
              status: 404,
            };
          }

          const availableUnits =
            inventory.totalUnits -
            inventory.reservedUnits;

          if (availableUnits < quantity) {
            return {
              error:
                "Not enough stock available",
              status: 409,
            };
          }

          await tx.inventory.update({
            where: {
              productId_warehouseId: {
                productId,
                warehouseId,
              },
            },
            data: {
              reservedUnits: {
                increment: quantity,
              },
            },
          });

          const reservation =
            await tx.reservation.create({
              data: {
                reservationCode:
                  crypto.randomUUID(),

                productId,
                warehouseId,
                quantity,

                status: "PENDING",

                expiresAt: new Date(
                  Date.now() +
                    10 * 60 * 1000
                ),
              },
            });

          return {
            reservation,
            status: 201,
          };
        });

      if ("error" in result) {
        return NextResponse.json(
          {
            error: result.error,
          },
          {
            status: result.status,
          }
        );
      }

      return NextResponse.json(
        result,
        {
          status: 201,
        }
      );
    } finally {
      await releaseLock(lockKey);
    }
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}