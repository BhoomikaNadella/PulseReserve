import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  }
) {
  try {
    const { id } = await context.params;

    const reservation =
      await prisma.reservation.findUnique({
        where: {
          id,
        },
      });

    if (!reservation) {
      return NextResponse.json(
        {
          error:
            "Reservation not found",
        },
        {
          status: 404,
        }
      );
    }

    if (
      reservation.status !== "PENDING"
    ) {
      return NextResponse.json(
        {
          error:
            "Reservation already processed",
        },
        {
          status: 400,
        }
      );
    }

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
              "RELEASED",

            releasedAt:
              new Date(),
          },
        });
      }
    );

    return NextResponse.json({
      success: true,
      message:
        "Reservation released",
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