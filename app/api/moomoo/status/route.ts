import { auth } from "@clerk/nextjs/server";
import net from "net";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function pingTCP(host: string, port: number, timeoutMs = 3000): Promise<number | null> {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = net.createConnection({ host, port });
    socket.setTimeout(timeoutMs);

    socket.on("connect", () => {
      const latencyMs = Date.now() - start;
      socket.destroy();
      resolve(latencyMs);
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve(null);
    });

    socket.on("error", () => {
      resolve(null);
    });
  });
}

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const host = searchParams.get("host") || process.env.MOOMOO_OPEND_HOST || "127.0.0.1";
  const port = Number(searchParams.get("port") || process.env.MOOMOO_OPEND_PORT || "11111");
  const environment = process.env.MOOMOO_DEFAULT_TRD_ENV || "SIMULATE";

  const latencyMs = await pingTCP(host, port);

  return NextResponse.json({
    reachable: latencyMs !== null,
    latencyMs,
    host,
    port,
    environment,
    checkedAt: Date.now()
  });
}
