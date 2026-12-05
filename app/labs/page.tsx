import Link from "next/link";

export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <h3>John Kerrigan</h3>
      <a href="https://github.com/Jackerrigan/webdev-client" id="wd-github">
        Github Lab Repo
      </a>{" "}
      <br />
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">
            Lab 4: Client State
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5">Lab 5: Express REST APIs</Link>
        </li>
        <li>
          <Link href="/labs/lab6">Lab 6: MongoDB</Link>
        </li>
        <li>
          <Link
            href="https://webdev-server-2r0u.onrender.com"
            id="wd-render-link"
          >
            Render
          </Link>
        </li>
        <li>
          <Link
            href="https://github.com/Jackerrigan/webdev-server"
            id="wd-server-link"
          >
            Server
          </Link>
        </li>
      </ul>
    </div>
  );
}
