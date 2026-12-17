import { useState } from 'react';
import { authHeaders, requestJson } from '../api/client';
import { useAuth } from '../context/useAuth';

function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  async function loadMyOrders() {
    setMessage('');
    try {
      const data = await requestJson('/api/orders/user/my-orders', {
        headers: { ...authHeaders(token) },
      });
      setOrders(data.orders || []);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-xl font-semibold text-ink">My Orders</h2>
      <p className="mt-1 text-sm text-slate-500">Uses signed-in token. Creates can be tested via `backend-api.http` after product creation.</p>
      <button className="mt-4 rounded-lg bg-reef px-4 py-2 text-sm font-semibold text-white" onClick={loadMyOrders} type="button">
        Load My Orders
      </button>
      {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
      <ul className="mt-3 space-y-2 text-sm text-slate-700">
        {orders.length === 0 ? <li>No orders found</li> : orders.map((order) => <li key={order._id}>• {order.orderId} - {order.status}</li>)}
      </ul>
    </div>
  );
}

export default OrdersPage;
