"use client";

import { useEffect, useState } from "react";

type Props = {
  expiresAt: string;
};

export default function CountdownTimer({
  expiresAt,
}: Props) {

  const [timeLeft, setTimeLeft] =
    useState(0);

  useEffect(() => {

    function updateTimer() {

      const difference =
        Math.max(
          0,
          Math.floor(
            (
              new Date(
                expiresAt
              ).getTime() -
              Date.now()
            ) / 1000
          )
        );

      setTimeLeft(difference);
    }

    updateTimer();

    const interval =
      setInterval(
        updateTimer,
        1000
      );

    return () =>
      clearInterval(interval);

  }, [expiresAt]);

  const minutes =
    Math.floor(timeLeft / 60);

  const seconds =
    timeLeft % 60;

  const isCritical =
    timeLeft <= 60;

  return (
    <div
      className={`rounded-3xl border p-8 mb-10 text-center transition-all
      ${
        isCritical
          ? "border-red-500/40 bg-red-500/10"
          : "border-amber-500/30 bg-amber-500/10"
      }`}
    >

      <p className="text-zinc-400 mb-3">
        Reservation expires in
      </p>

      <div
        className={`text-7xl font-bold tracking-widest
        ${
          isCritical
            ? "text-red-400 animate-pulse"
            : "text-amber-400"
        }`}
      >

        {String(minutes).padStart(
          2,
          "0"
        )}

        :

        {String(seconds).padStart(
          2,
          "0"
        )}

      </div>

    </div>
  );
}