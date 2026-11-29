"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { setCurrentUser } = useAccountContext();
  const signin = async () => {
    try {
      const user = await client.signin({ username, password });
      if (!user) return;
      setCurrentUser(user);
      router.push("/dashboard");
    } catch {
      setError("Invalid username or password");
    }
  };

  return (
    <div id="wd-signin-screen">
      <h3>Sign in</h3>
      {error && <div id="wd-signin-error">{error}</div>}
      <input
        id="wd-username"
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="button" onClick={signin} id="wd-signin-btn">
        Sign in
      </button>{" "}
      <Link href="/account/signup" id="wd-signup-link">
        Sign up
      </Link>
    </div>
  );
}
