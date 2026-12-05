"use client";
import axios from "axios";
import { useState } from "react";

const API = `${process.env.NEXT_PUBLIC_HTTP_SERVER}/api/todos`;

type Todo = {
  _id: string;
  title: string;
  completed: boolean;
  description: string;
};

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState<Record<string, Todo>>({});
  const [filter, setFilter] = useState<"all" | "completed">("all");
  const [status, setStatus] = useState("");

  const load = async (which: "all" | "completed") => {
    const { data } = await axios.get<Todo[]>(API, {
      params: which === "completed" ? { completed: true } : {},
    });
    setFilter(which);
    setTodos(data);
    setDetails({});
    setStatus(`Retrieved ${data.length} todos`);
  };

  const create = async () => {
    if (!title.trim()) return;
    await axios.post(API, { title, completed: false, description: "" });
    setTitle("");
    await load(filter);
  };

  const findById = async (id: string) => {
    const { data } = await axios.get<Todo>(`${API}/${id}`);
    setDetails((d) => ({ ...d, [id]: data }));
  };

  const toggleCompleted = async (todo: Todo) => {
    await axios.put(`${API}/${todo._id}`, { completed: !todo.completed });
    await load(filter);
  };

  const remove = async (id: string) => {
    await axios.delete(`${API}/${id}`);
    await load(filter);
  };

  return (
    <div id="wd-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <button id="wd-find-all-todos" onClick={() => load("all")}>
        Find all
      </button>{" "}
      <button id="wd-find-completed-todos" onClick={() => load("completed")}>
        Find completed
      </button>{" "}
      <button id="wd-create-todo" onClick={create}>
        Create
      </button>
      <br />
      <input
        id="wd-todo-title"
        placeholder="New todo title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="mt-2 border px-2 py-1"
      />
      {status && <p id="wd-todos-status">{status}</p>}
      <ul>
        {todos.map((todo) => (
          <li key={todo._id} className="mb-2">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleCompleted(todo)}
              className="mr-2"
            />
            {todo.title}{" "}
            <button onClick={() => findById(todo._id)}>By id</button>{" "}
            <button onClick={() => remove(todo._id)}>Delete</button>
            {details[todo._id] && (
              <pre>{JSON.stringify(details[todo._id])}</pre>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
