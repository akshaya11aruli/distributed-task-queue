import { useEffect, useState } from 'react';
import { requestJson } from '../api/client';

function OverviewPage() {
  const [products, setProducts] = useState(0);
  const [categories, setCategories] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    void (async () => {
      setError('');
      try {
        const [p, c] = await Promise.all([
          requestJson('/api/products'),
          requestJson('/api/categories'),
        ]);
        setProducts((p.products || []).length);
        setCategories((c.categories || []).length);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {error ? <p className="md:col-span-2 rounded-lg bg-orange-100 p-2 text-sm text-orange-700">{error}</p> : null}
      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Products</p>
        <p className="mt-2 text-2xl font-bold text-ink">{products}</p>
      </article>
      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Categories</p>
        <p className="mt-2 text-2xl font-bold text-ink">{categories}</p>
      </article>
    </div>
  );
}

export default OverviewPage;
