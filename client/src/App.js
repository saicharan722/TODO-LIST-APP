import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");


  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return d.toLocaleString(undefined, options);
  };

  
  useEffect(() => {
    axios.get("http://localhost:5000/todos").then((res) => {
      const sorted = [...res.data].sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt) -
          new Date(a.updatedAt || a.createdAt)
      );
      setTasks(sorted);
    });
  }, []);

  
  const addTask = () => {
    if (title.trim() === ""){
    setError("⚠️ Please enter a task title before adding!"); return;}
    const nowISO = new Date().toISOString();
    axios
      .post("http://localhost:5000/todos", {
        title,
        description,
        createdAt: nowISO,
        updatedAt: nowISO,
        completed: false,
      })
      .then((res) => {
        setTasks((prev) => [res.data, ...prev]);
        setTitle("");
        setDescription("");
      });
  };

  
  const toggleComplete = (id, completed) => {
    const nowISO = new Date().toISOString();
    axios
      .put(`http://localhost:5000/todos/${id}`, {
        completed: !completed,
        updatedAt: nowISO,
      })
      .then((res) => {
        setTasks((prev) =>
          prev
            .map((t) => (t._id === id ? res.data : t))
            .sort(
              (a, b) =>
                new Date(b.updatedAt || b.createdAt) -
                new Date(a.updatedAt || a.createdAt)
            )
        );
      });
  };

  
  const deleteTask = (id) => {
    axios.delete(`http://localhost:5000/todos/${id}`).then(() => {
      setTasks((prev) => prev.filter((t) => t._id !== id));
    });
  };

  
  const saveEdit = (id, updatedTitle, updatedDescription) => {
    const nowISO = new Date().toISOString();
    axios
      .put(`http://localhost:5000/todos/${id}`, {
        title: updatedTitle,
        description: updatedDescription,
        updatedAt: nowISO,
      })
      .then((res) => {
        setTasks((prev) => {
          const without = prev.filter((t) => t._id !== id);
          return [res.data, ...without];
        });
      });
  };

  
  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  return (
    <div className="app">
      <h1>📋 ToDo-List-App</h1>

      
      <div className="filter-buttons">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          className={filter === "pending" ? "active" : ""}
          onClick={() => setFilter("pending")}
        >
          Pending
        </button>
        <button
          className={filter === "completed" ? "active" : ""}
          onClick={() => setFilter("completed")}
        >
          Completed
        </button>
      </div>

      
      <div className="todo-form">
        <input
  type="text"
  placeholder="Enter Title..."
  value={title}
  onChange={(e) => {
    setTitle(e.target.value);
    if (e.target.value.trim() !== "") {
      setError("");   
    }
  }}
/>
 {error && <p className="error-message">{error}</p>}  
        
        <textarea
          placeholder="Enter Description...(optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button onClick={addTask}>Add Task</button>
      </div>

     
      <div className="task-list">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            toggleComplete={toggleComplete}
            deleteTask={deleteTask}
            saveEdit={saveEdit}
            formatDate={formatDate}
          />
        ))}
      </div>

      
      <div className="task-counts">
        <span>Total: {totalCount}</span>
        <span> | Completed: {completedCount}</span>
        <span> | Pending: {pendingCount}</span>
      </div>
    </div>
  );
}


function TaskCard({ task, toggleComplete, deleteTask, saveEdit, formatDate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title || "");
  const [editDescription, setEditDescription] = useState(
    task.description || ""
  );

  useEffect(() => {
    setEditTitle(task.title || "");
    setEditDescription(task.description || "");
  }, [task.title, task.description]);

  const handleSave = () => {
    if (editTitle.trim() === "") return;
    saveEdit(task._id, editTitle, editDescription);
    setIsEditing(false);
  };

  return (
    <div className={`task-card ${task.completed ? "task-completed" : ""}`}>
      <div className="task-info">
        {isEditing ? (
          <>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
            />
          </>
        ) : (
          <>
            <strong>{task.title}</strong>
            <br />
            <small>{task.description}</small>
            <br />
            
      <small className="task-id">ID: {task.id || task._id}</small>
            <em className="task-timestamp">
              {task.updatedAt
                ? `Last edited: ${formatDate(task.updatedAt)}`
                : `Created: ${formatDate(task.createdAt)}`}
            </em>
          </>
        )}
      </div>

      <div className="task-buttons">
        {isEditing ? (
          <button className="save-btn" onClick={handleSave}>
            Save
          </button>
        ) : (
          <button className="edit-btn" onClick={() => setIsEditing(true)}>
            Edit
          </button>
        )}
        <button
          className="complete-btn"
          onClick={() => toggleComplete(task._id, task.completed)}
        >
          {task.completed ? "Undo" : "Complete"}
        </button>
        <button className="delete-btn" onClick={() => deleteTask(task._id)}>
          Delete
        </button>
      </div>
    </div>
  );
}

export default App;
