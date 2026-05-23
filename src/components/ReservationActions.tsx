"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  reservationId: string;
};

export default function ReservationActions({
  reservationId,
}: Props) {

  const router =
    useRouter();

  const [loading, setLoading] =
    useState(false);

  async function confirmReservation() {

    try {

      setLoading(true);

      const response =
        await fetch(
          `/api/reservations/${reservationId}/confirm`,
          {
            method: "POST",
          }
        );

      const data =
        await response.json();

      if (!response.ok) {

        alert(
          data.error ||
            "Confirmation failed"
        );

        return;
      }

      alert(
        "Reservation confirmed 😎🔥"
      );

      router.refresh();

    } catch (error) {

      console.error(error);

      alert("Something went wrong");

    } finally {

      setLoading(false);

    }
  }

  async function releaseReservation() {

    try {

      setLoading(true);

      const response =
        await fetch(
          `/api/reservations/${reservationId}/release`,
          {
            method: "POST",
          }
        );

      const data =
        await response.json();

      if (!response.ok) {

        alert(
          data.error ||
            "Release failed"
        );

        return;
      }

      alert(
        "Reservation released"
      );

      router.push("/");

    } catch (error) {

      console.error(error);

      alert("Something went wrong");

    } finally {

      setLoading(false);

    }
  }

  return (
    <div className="flex gap-4">

      <button
        onClick={confirmReservation}
        disabled={loading}
        className="flex-1 bg-white text-black py-4 rounded-2xl font-semibold hover:bg-zinc-200 transition disabled:opacity-50"
      >

        {loading
          ? "Processing..."
          : "Confirm Purchase"}

      </button>

      <button
        onClick={releaseReservation}
        disabled={loading}
        className="flex-1 border border-zinc-700 py-4 rounded-2xl font-semibold hover:bg-zinc-900 transition disabled:opacity-50"
      >

        Cancel Reservation

      </button>

    </div>
  );
}