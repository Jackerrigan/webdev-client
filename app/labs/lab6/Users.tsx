"use client";
import { useState } from "react";
import * as client from "../../(kambaz)/account/client";

type User = {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  role: string;
  email?: string;
  loginId?: string;
  section?: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editing, setEditing] = useState(false);

  const load = async (nextName: string, nextRole: string) => {
    let data: User[];
    if (nextName) data = await client.findUsersByPartialName(nextName);
    else if (nextRole) data = await client.findUsersByRole(nextRole);
    else data = await client.findAllUsers();
    // when both filters are set, narrow the name results by role client-side
    if (nextName && nextRole) data = data.filter((u) => u.role === nextRole);
    setUsers(data);
    setStatus(`Retrieved ${data.length} users`);
  };

  const changeName = async (next: string) => {
    setName(next);
    await load(next, role);
  };

  const changeRole = async (next: string) => {
    setRole(next);
    await load(name, next);
  };

  const create = async () => {
    const [firstName, ...rest] = name.trim().split(/\s+/);
    await client.createUser({
      firstName: firstName || "New",
      lastName: rest.join(" ") || `User ${users.length + 1}`,
      username: `${(firstName || "newuser").toLowerCase()}${Date.now()}`,
      password: "password123",
      section: "S101",
      role: role || "STUDENT",
    });
    // reload without the name filter so the new user is visible
    setName("");
    await load("", role);
  };

  const remove = async (id: string) => {
    await client.deleteUser(id);
    if (selected?._id === id) closeDetails();
    await load(name, role);
  };

  const openDetails = async (id: string) => {
    const user = await client.findUserById(id);
    setSelected(user);
    setEditName(`${user.firstName ?? ""} ${user.lastName ?? ""}`.trim());
    setEditing(false);
  };

  const closeDetails = () => {
    setSelected(null);
    setEditing(false);
  };

  const save = async () => {
    if (!selected) return;
    const [firstName, ...rest] = editName.trim().split(/\s+/);
    const updated = {
      ...selected,
      firstName,
      lastName: rest.join(" "),
    };
    await client.updateUser(updated);
    setSelected(updated);
    setEditing(false);
    await load(name, role);
  };

  return (
    <div id="wd-users">
      <h3>Lab 6 users (Mongoose)</h3>
      <button id="wd-find-all-users" onClick={() => load(name, role)}>
        Find users
      </button>{" "}
      <button id="wd-create-user" onClick={create}>
        Create user
      </button>
      <br />
      <input
        id="wd-user-search"
        placeholder="Search by name"
        value={name}
        onChange={(e) => changeName(e.target.value)}
        className="mt-2 mr-2 border px-2 py-1"
      />
      <select
        id="wd-user-role"
        value={role}
        onChange={(e) => changeRole(e.target.value)}
        className="border px-2 py-1"
      >
        <option value="">All roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      {status && <p id="wd-users-status">{status}</p>}
      <ul>
        {users.map((u) => (
          <li key={u._id} className="mb-2">
            <button onClick={() => openDetails(u._id)}>
              {u.firstName} {u.lastName}
            </button>{" "}
            ({u.username}, {u.role})
          </li>
        ))}
      </ul>
      {selected && (
        <div id="wd-user-details" className="mt-3 border p-3">
          {editing ? (
            <input
              id="wd-edit-user-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && save()}
              className="border px-2 py-1"
            />
          ) : (
            <h4
              onClick={() => setEditing(true)}
              className="cursor-pointer text-red-700"
            >
              {selected.firstName} {selected.lastName}
            </h4>
          )}
          <p className="m-0">
            <b>Email:</b>{" "}
            {editing ? (
              <input
                id="wd-edit-user-email"
                type="email"
                value={selected.email ?? ""}
                onChange={(e) =>
                  setSelected({ ...selected, email: e.target.value })
                }
                className="border px-2 py-1"
              />
            ) : (
              selected.email
            )}
          </p>
          <p className="m-0">
            <b>Roles:</b>{" "}
            {editing ? (
              <select
                id="wd-edit-user-role"
                value={selected.role}
                onChange={(e) =>
                  setSelected({ ...selected, role: e.target.value })
                }
                className="border px-2 py-1"
              >
                <option value="STUDENT">Students</option>
                <option value="TA">Assistants</option>
                <option value="FACULTY">Faculty</option>
                <option value="ADMIN">Administrators</option>
              </select>
            ) : (
              selected.role
            )}
          </p>
          <p className="m-0">
            <b>Login ID:</b> {selected.loginId}
          </p>
          <p className="m-0">
            <b>Section:</b> {selected.section}
          </p>
          <div className="mt-2">
            {editing ? (
              <button id="wd-save-user" onClick={save}>
                Save
              </button>
            ) : (
              <button id="wd-edit-user" onClick={() => setEditing(true)}>
                Edit
              </button>
            )}{" "}
            <button id="wd-delete-user" onClick={() => remove(selected._id)}>
              Delete
            </button>{" "}
            <button id="wd-cancel-user" onClick={closeDetails}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
