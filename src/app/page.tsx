import { prisma } from "@/lib/prisma";
import ReserveButton from "@/components/ReserveButton";
export default async function HomePage() {

  const products =
    await prisma.product.findMany({
      include: {
        inventories: {
          include: {
            warehouse: true,
          },
        },
      },
    });

  return (
    <main className="min-h-screen bg-black text-white">

      <div className="border-b border-zinc-800">

        <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">

          <div>
            <h1 className="text-5xl font-bold">
              PulseReserve
            </h1>

            <p className="text-zinc-400 mt-2">
              Real-time distributed inventory reservation engine
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />

            <span className="text-sm text-zinc-400">
              Inventory Network Live
            </span>

          </div>

        </div>

      </div>

      <div className="max-w-7xl mx-auto px-8 py-10">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {products.map((product) => {

            const glowClass =
              product.rarityTier === "GRAIL"
                ? "border-yellow-500 shadow-[0_0_40px_rgba(234,179,8,0.35)]"
                : product.rarityTier === "RARE"
                ? "border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.25)]"
                : "border-zinc-800";

            return (
              <div
                key={product.id}
                className={`rounded-3xl border bg-zinc-950 p-6 transition hover:scale-[1.02] ${glowClass}`}
              >

                <div className="flex items-center justify-between mb-5">

                  <h2 className="text-2xl font-bold">
                    {product.name}
                  </h2>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${
                      product.rarityTier === "GRAIL"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : product.rarityTier === "RARE"
                        ? "bg-cyan-500/20 text-cyan-400"
                        : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {product.rarityTier}
                  </span>

                </div>

                <p className="text-zinc-400 mb-6">
                  {product.description}
                </p>

                <div className="space-y-4 mb-6">

                  {product.inventories.map((inventory) => {

                    const available =
                      inventory.totalUnits -
                      inventory.reservedUnits;

                    const percentage =
                      (available /
                        inventory.totalUnits) *
                      100;

                    let barColor =
                      "bg-green-500";

                    if (percentage < 30) {
                      barColor =
                        "bg-red-500";
                    } else if (
                      percentage < 60
                    ) {
                      barColor =
                        "bg-amber-500";
                    }

                    return (
                      <div
                        key={inventory.id}
                        className="space-y-2"
                      >

                        <div className="flex items-center justify-between text-sm">

                          <span>
                            {
                              inventory
                                .warehouse
                                .name
                            }
                          </span>

                          <span
                            className={`font-semibold ${
                              available < 5
                                ? "text-red-400 animate-pulse"
                                : "text-zinc-300"
                            }`}
                          >
                            {available} available
                          </span>

                        </div>

                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">

                          <div
                            className={`h-full ${barColor}`}
                            style={{
                              width: `${percentage}%`,
                            }}
                          />

                        </div>

                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between">

                  <div>
                    <p className="text-zinc-500 text-sm">
                      Price
                    </p>

                    <p className="text-3xl font-bold">
                      ₹{product.price}
                    </p>
                  </div>

                  <ReserveButton
                    productId={product.id}
                    warehouseId={
                      product.inventories[0]
                        .warehouseId
                    }
                  />

                </div>

              </div>
            );
          })}
        </div>

      </div>

    </main>
  );
}