import { useEffect, useState } from 'react';
import { Bell, BellRing, Check, Trash2, Star } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatDateTime, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function NotificationsPage() {
  const { refreshUnread } = useCart();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pushStatus, setPushStatus] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/notifications')
      .then((res) => {
        setNotifications(res.data.data.notifications || []);
        refreshUnread();
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all');
    load();
  };

  const dismiss = async (id) => {
    await api.delete(`/notifications/${id}`);
    load();
  };

  const enableBrowserPush = async () => {
    setPushStatus('');
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setPushStatus('Browser push notifications are not supported in this browser.');
      return;
    }
    try {
      const keyRes = await api.get('/push/vapid-public-key');
      if (!keyRes.data.data.configured || !keyRes.data.data.publicKey) {
        setPushStatus('Push notifications are not configured on the server (missing VAPID keys).');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setPushStatus('Browser notification permission was denied.');
        return;
      }

      const reg = await navigator.serviceWorker.register('/sw.js');
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyRes.data.data.publicKey),
      });

      await api.post('/push/subscribe', { subscription: sub.toJSON() });
      setPushStatus('Browser push notifications enabled successfully!');
    } catch (err) {
      setPushStatus(getApiErrorMessage(err, 'Failed to enable browser push notifications.'));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold text-slate-900">Notifications</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={enableBrowserPush}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400"
          >
            <BellRing className="w-4 h-4" /> Enable Browser Push
          </button>
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
          >
            <Check className="w-4 h-4" /> Mark All Read
          </button>
        </div>
      </div>

      {pushStatus && (
        <div className="p-3 rounded-lg bg-slate-900 text-white text-xs">{pushStatus}</div>
      )}

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="Updates about your enquiries, quotations, and production will appear here." />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`border rounded-xl p-4 flex items-start justify-between gap-4 ${
                n.isRead ? 'bg-white border-slate-200' : 'bg-amber-50/50 border-amber-200'
              }`}
            >
              <div>
                <div className="font-semibold text-sm text-slate-900">{n.title}</div>
                <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                <div className="text-[11px] text-slate-400 mt-2">{formatDateTime(n.createdAt)}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.isRead && (
                  <button type="button" onClick={() => markRead(n._id)} className="text-xs font-semibold text-amber-600 hover:underline">
                    Mark read
                  </button>
                )}
                <button type="button" onClick={() => dismiss(n._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MyReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reviews/my')
      .then((res) => setReviews(res.data.data.reviews || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">My Reviews</h1>
      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews submitted" description="Your submitted product reviews and their moderation status will appear here." />
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-slate-900">{r.product?.name}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold">{r.moderationStatus}</span>
              </div>
              <div className="text-sm font-medium">{r.title} ({r.rating}/5)</div>
              <p className="text-xs text-slate-600">{r.content}</p>
              <div className="text-[11px] text-slate-400">{formatDate(r.createdAt)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
