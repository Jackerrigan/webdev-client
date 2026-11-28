import Environment from "./Environment";
import PathParameters from "./PathParameters";
import QueryParameters from "./QueryParameters";
import WorkingWithRemoteArrays from "./WorkingWithRemoteArrays";
import WorkingWithRemoteObjects from "./WorkingWithRemoteObjects";

export default function Lab5() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  return (
    <div id="wd-lab5">
      <h2>Lab 5</h2>
      <a id="wd-welcome-link" href={`${HTTP_SERVER}/lab5/welcome`}>
        Welcome
      </a>
      <Environment />
      <PathParameters />
      <QueryParameters />
      <WorkingWithRemoteObjects />
      <WorkingWithRemoteArrays />
    </div>
  );
}
