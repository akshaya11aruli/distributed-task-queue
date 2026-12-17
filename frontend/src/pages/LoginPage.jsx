import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: 'test@example.com', password: 'password123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await login(form.email, form.password);
      navigate(data?.user?.role === 'admin' ? '/dashboard/queue' : '/dashboard/overview');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-4">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-soft md:p-8">
        <h1 className="text-3xl font-bold text-ink">Login</h1>
        <p className="mt-2 text-sm text-slate-600">Sign in to access dashboard pages.</p>
        <p className="mt-2 rounded-lg bg-slate-100 p-2 text-xs text-slate-600">
          Admin demo login: admin@shitaks.com / Admin123!
        </p>
        {error ? <p className="mt-3 rounded-lg bg-orange-100 p-2 text-sm text-orange-700">{error}</p> : null}

        <form className="mt-5 grid gap-3" onSubmit={onSubmit}>
          <input
            className="rounded-xl border border-slate-300 px-3 py-2 outline-none ring-reef/30 focus:ring"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
          <input
            className="rounded-xl border border-slate-300 px-3 py-2 outline-none ring-reef/30 focus:ring"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
          <button className="rounded-xl bg-reef px-4 py-2 text-sm font-semibold text-white" disabled={loading} type="submit">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          No account?{' '}
          <Link className="font-semibold text-reef" to="/register">
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
