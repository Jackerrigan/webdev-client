const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

// Read-only: reports the Express server's Mongo connection status.
export async function GET() {
  try {
    const res = await fetch(`${HTTP_SERVER}/lab6/status`, {
      cache: "no-store",
    });
    return Response.json(await res.json(), { status: res.status });
  } catch {
    return Response.json(
      { status: "unreachable", database: null, host: null },
      { status: 502 },
    );
  }
}
