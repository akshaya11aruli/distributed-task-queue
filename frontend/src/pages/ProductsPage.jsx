import { useEffect, useState } from 'react';
import { authHeaders, requestJson } from '../api/client';
import { useAuth } from '../context/useAuth';

function ProductsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: 'Phone',
    sku: 'PH001',
    description: 'Smart phone',
    category: '',
    price: 15000,
    stock: 10,
  });

  async function load() {
    const [p, c] = await Promise.all([requestJson('/api/products'), requestJson('/api/categories')]);
    setProducts(p.products || []);
    setCategories(c.categories || []);
    if (!form.category && (c.categories || []).length > 0) {
      setForm((prev) => ({ ...prev, category: c.categories[0]._id }));
    }
  }

  useEffect(() => {
    void (async () => {
      const [p, c] = await Promise.all([requestJson('/api/products'), requestJson('/api/categories')]);
      setProducts(p.products || []);
      setCategories(c.categories || []);
      if (c.categories?.length > 0) {
        setForm((prev) => (prev.category ? prev : { ...prev, category: c.categories[0]._id }));
      }
    })();
  }, []);

  async function createProduct(event) {
    event.preventDefault();
    setMessage('');

    try {
      await requestJson('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
        body: JSON.stringify({ ...form, images: ['https://example.com/phone.jpg'] }),
      });
      setMessage('Product created');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold text-ink">Create Product</h2>
        <p className="mt-1 text-sm text-slate-500">Admin role required.</p>
        <form className="mt-4 grid gap-3" onSubmit={createProduct}>
          <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
          <textarea className="rounded-lg border border-slate-300 px-3 py-2" rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
          <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required />
          <button className="rounded-lg bg-reef px-4 py-2 text-sm font-semibold text-white" type="submit">Create</button>
        </form>
        {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
      </article>

      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold text-ink">Product List</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {products.length === 0 ? <li>No products yet</li> : products.map((item) => <li key={item._id}>• {item.name} - Rs.{item.price}</li>)}
        </ul>
      </article>
    </div>
  );
}

export default ProductsPage;
