import { useEffect, useState } from "react";

export default function Dashboard() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/";
    return null;
  }

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");

  // Fetch tasks
  const loadTasks = async () => {
    const res = await fetch("http://localhost:3001/tasks");
    const data = await res.json();
    setTasks(data);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Add task
  const addTask = async () => {
    await fetch("http://localhost:3001/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    });

    setTitle("");
    loadTasks();
  };

  // Delete task
  const deleteTask = async (id) => {
    await fetch(`http://localhost:3001/tasks/${id}`, {
      method: "DELETE",
    });

    loadTasks();
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Dashboard 🎉</h1>

      {/* Add Task */}
      <div className="mb-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task"
          className="border p-2 mr-2"
        />

        <button
          onClick={addTask}
          className="bg-black text-white px-4 py-2"
        >
          Add
        </button>
      </div>

      {tasks.map((task) => (
  <div
    key={task.id}
    className="flex justify-between items-center bg-gray-100 p-2 mb-2"
  >
    <div className="flex items-center gap-2">

      {/* Status toggle */}
      <input
        type="checkbox"
        checked={task.completed}
        onChange={async () => {
          await fetch(
            `http://localhost:3001/tasks/${task.id}`,
            { method: "PUT" }
          );
          loadTasks();
        }}
      />

      <span
        className={
          task.completed
            ? "line-through text-gray-500"
            : ""
        }
      >
        {task.title}
      </span>
    </div>

    <button
      onClick={() => deleteTask(task.id)}
      className="text-red-500"
    >
      Delete
    </button>
  </div>
))}


      {/* Logout */}
      <button
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/";
        }}
        className="bg-red-500 text-white px-4 py-2 mt-6"
      >
        Logout
      </button>
    </div>
  );
}
