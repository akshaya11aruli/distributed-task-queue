import { useEffect, useState } from 'react';
import { authHeaders, requestJson } from '../api/client';
import { useAuth } from '../context/useAuth';

function CategoriesPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [name, setName] = useState('Electronics');
  const [description, setDescription] = useState('All electronic items');
  const [message, setMessage] = useState('');

  async function load() {
    const data = await requestJson('/api/categories');
    setItems(data.categories || []);
  }

  useEffect(() => {
    void (async () => {
      const data = await requestJson('/api/categories');
      setItems(data.categories || []);
    })();
  }, []);

  async function createCategory(event) {
    event.preventDefault();
    setMessage('');
    try {
      await requestJson('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
        body: JSON.stringify({ name, description }),
      });
      setMessage('Category created');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold text-ink">Create Category</h2>
        <p className="mt-1 text-sm text-slate-500">Admin role required.</p>
        <form className="mt-4 grid gap-3" onSubmit={createCategory}>
          <input className="rounded-lg border border-slate-300 px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
          <textarea className="rounded-lg border border-slate-300 px-3 py-2" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          <button className="rounded-lg bg-reef px-4 py-2 text-sm font-semibold text-white" type="submit">Create</button>
        </form>
        {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
      </article>

      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold text-ink">Category List</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {items.length === 0 ? <li>No categories yet</li> : items.map((item) => <li key={item._id}>• {item.name}</li>)}
        </ul>
      </article>
    </div>
  );
}

export default CategoriesPage;
