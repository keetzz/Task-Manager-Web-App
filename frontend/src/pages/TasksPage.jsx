import { useEffect, useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';

export default function TasksPage() {
  const { api } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks/');
      setTasks(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = { title, description };
    const { data } = await api.post('/tasks/', payload);
    setTasks([data, ...tasks]);
    setTitle('');
    setDescription('');
  };

  const toggleTask = async (task) => {
    const { data } = await api.post(`/tasks/${task.id}/toggle/`);
    setTasks(tasks.map((t) => (t.id === task.id ? data : t)));
  };

  const updateTask = async (task, updates) => {
    const { data } = await api.patch(`/tasks/${task.id}/`, updates);
    setTasks(tasks.map((t) => (t.id === task.id ? data : t)));
  };

  const deleteTask = async (task) => {
    await api.delete(`/tasks/${task.id}/`);
    setTasks(tasks.filter((t) => t.id !== task.id));
  };

  return (
    <div style={{ maxWidth: 720, margin: '20px auto' }}>
      <h2>Your Tasks</h2>
      <form onSubmit={addTask} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Add Task</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {tasks.map((task) => (
            <li key={task.id} style={{ border: '1px solid #eee', padding: 12, marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input type="checkbox" checked={task.is_completed} onChange={() => toggleTask(task)} />
                <input
                  style={{ flex: 1 }}
                  value={task.title}
                  onChange={(e) => updateTask(task, { title: e.target.value })}
                />
                <button onClick={() => deleteTask(task)} style={{ color: 'red' }}>Delete</button>
              </div>
              <textarea
                style={{ width: '100%', marginTop: 8 }}
                value={task.description}
                onChange={(e) => updateTask(task, { description: e.target.value })}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
