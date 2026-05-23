import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest
) {
  try {

    const authHeader =
      req.headers.get("authorization");

    if (
      authHeader !==
      `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const expiredReservations =
      await prisma.reservation.findMany({
        where: {
          status: "PENDING",

          expiresAt: {
            lt: new Date(),
          },
        },
      });

    for (const reservation of expiredReservations) {

      await prisma.$transaction(
        async (tx) => {

          await tx.inventory.update({
            where: {
              productId_warehouseId: {
                productId:
                  reservation.productId,

                warehouseId:
                  reservation.warehouseId,
              },
            },

            data: {
              reservedUnits: {
                decrement:
                  reservation.quantity,
              },
            },
          });

          await tx.reservation.update({
            where: {
              id:
                reservation.id,
            },

            data: {
              status:
                "EXPIRED",
            },
          });
        }
      );
    }

    return NextResponse.json({
      success: true,
      expiredProcessed:
        expiredReservations.length,
    });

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