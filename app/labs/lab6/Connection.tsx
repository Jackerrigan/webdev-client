"use client";
import axios from "axios";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function DbStatus() {
  const [result, setResult] = useState<object | null>(null);

  const readStatus = async () => {
    try {
      const { data } = await axios.get(`${HTTP_SERVER}/api/db-status`);
      const connected = data.status === "connected";
      setResult({
        mongo: connected,
        database: connected ? data.database : "not configured",
        note: connected
          ? `Connected to ${data.host}.`
          : `Connection status: ${data.status}.`,
      });
    } catch {
      setResult({
        mongo: false,
        database: "not configured",
        note: "Could not reach the Express server.",
      });
    }
  };

  return (
    <div id="wd-db-status">
      <h3>MongoDB Connection</h3>
      <p>
        Students set <code>DATABASE_CONNECTION_STRING</code> on Express. This
        demo checks the server&apos;s database connection status.
      </p>
      <button
        id="wd-read-db-status"
        className="rounded bg-blue-600 px-3 py-1 text-white"
        onClick={readStatus}
      >
        Read connection status
      </button>
      {result && (
        <pre id="wd-db-status-output" className="mt-2">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
