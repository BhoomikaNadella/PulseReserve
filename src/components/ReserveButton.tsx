"use client";

import { useRouter } from "next/navigation";

type Props = {
  productId: string;
  warehouseId: string;
};

export default function ReserveButton({
  productId,
  warehouseId,
}: Props) {

  const router =
    useRouter();

  async function handleReserve() {

    const response =
      await fetch(
        "/api/reservations",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            productId,
            warehouseId,
            quantity: 1,
          }),
        }
      );

    const data =
      await response.json();

    if (!response.ok) {

      alert(
        data.error ||
          "Reservation failed"
      );

      return;
    }

    router.push(
      `/reservations/${data.reservation.id}`
    );
  }

  return (
    <button
      onClick={handleReserve}
      className="bg-white text-black px-5 py-3 rounded-2xl font-semibold hover:bg-zinc-200 transition"
    >
      Reserve
    </button>
  );
}