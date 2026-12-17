import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: 'Test User',
    email: 'test@example.com',
    phone: '9876543210',
    password: 'password123',
    confirmPassword: 'password123',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register(form);
      navigate('/dashboard/overview');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-4">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-soft md:p-8">
        <h1 className="text-3xl font-bold text-ink">Register</h1>
        <p className="mt-2 text-sm text-slate-600">Create an account for dashboard access.</p>
        {error ? <p className="mt-3 rounded-lg bg-orange-100 p-2 text-sm text-orange-700">{error}</p> : null}

        <form className="mt-5 grid gap-3" onSubmit={onSubmit}>
          <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="rounded-xl border border-slate-300 px-3 py-2" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <input className="rounded-xl border border-slate-300 px-3 py-2" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <input className="rounded-xl border border-slate-300 px-3 py-2" type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
          <button className="rounded-xl bg-reef px-4 py-2 text-sm font-semibold text-white" disabled={loading} type="submit">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Already have an account?{' '}
          <Link className="font-semibold text-reef" to="/login">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}

export default RegisterPage;
