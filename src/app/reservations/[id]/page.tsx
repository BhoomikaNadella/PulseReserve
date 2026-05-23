import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

import ReservationActions from "@/components/ReservationActions";
import CountdownTimer from "@/components/CountdownTimer";

export default async function ReservationPage(
  props: {
    params: Promise<{
      id: string;
    }>;
  }
) {

  const params =
    await props.params;

  const reservation =
    await prisma.reservation.findUnique({
      where: {
        id: params.id,
      },

      include: {
        product: true,
        warehouse: true,
      },
    });

  if (!reservation) {
    return notFound();
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-8">

      <div className="w-full max-w-2xl rounded-3xl border border-zinc-800 bg-zinc-950 p-10">

        <div className="flex items-center justify-between mb-8">

          <div>

            <p className="text-zinc-500 text-sm mb-2">
              Reservation Active
            </p>

            <h1 className="text-4xl font-bold">
              {
                reservation.product
                  .name
              }
            </h1>

          </div>

          <div className="text-right">

            <p className="text-zinc-500 text-sm">
              Status
            </p>

            <p
              className={`font-semibold ${
                reservation.status ===
                "CONFIRMED"
                  ? "text-green-400"
                  : reservation.status ===
                    "RELEASED"
                  ? "text-red-400"
                  : reservation.status ===
                    "EXPIRED"
                  ? "text-zinc-500"
                  : "text-amber-400"
              }`}
            >
              {
                reservation.status
              }
            </p>

          </div>

        </div>

        <div className="grid grid-cols-2 gap-6 mb-10">

          <div className="rounded-2xl bg-zinc-900 p-5">

            <p className="text-zinc-500 text-sm mb-2">
              Warehouse
            </p>

            <p className="text-xl font-semibold">
              {
                reservation.warehouse
                  .name
              }
            </p>

          </div>

          <div className="rounded-2xl bg-zinc-900 p-5">

            <p className="text-zinc-500 text-sm mb-2">
              Quantity
            </p>

            <p className="text-xl font-semibold">
              {
                reservation.quantity
              }
            </p>

          </div>

        </div>

        <CountdownTimer
          expiresAt={
            reservation.expiresAt.toISOString()
          }
        />

        {reservation.status ===
        "PENDING" ? (

          <ReservationActions
            reservationId={
              reservation.id
            }
          />

        ) : (

          <div className="text-center py-4 rounded-2xl bg-zinc-900 border border-zinc-800">

            <p className="text-xl font-semibold">

              Reservation {
                reservation.status.toLowerCase()
              }

            </p>

          </div>

        )}

      </div>

    </main>
  );
}