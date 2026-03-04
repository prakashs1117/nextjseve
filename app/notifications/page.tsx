'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/v1/notifications');
      const data = await res.json();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string) => {
    await fetch(`/api/v1/notifications/${id}/read`, { method: 'PATCH' });
    fetchNotifications();
  };

  const markAllAsRead = async () => {
    await fetch('/api/v1/notifications/read-all', { method: 'PATCH' });
    fetchNotifications();
  };

  if (loading) {
    return (
      <AppLayout title="Notifications">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Notifications">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">Notifications</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">{unreadCount} unread</p>
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} className="px-4 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover">
                Mark All Read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <GlassCard className="p-12 text-center">
              <span className="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4 block">notifications_off</span>
              <p className="text-gray-600 dark:text-gray-400">No notifications yet</p>
            </GlassCard>
          ) : (
            <div className="space-y-4">
              {notifications.map(n => (
                <GlassCard key={n.id} className={`p-6 ${!n.read ? 'border-l-4 border-theme-primary' : ''}`}>
                  <div className="flex gap-4">
                    <span className="material-symbols-outlined text-theme-primary text-3xl">
                      {n.type === 'event_reminder' ? 'event' : n.type === 'post_liked' ? 'favorite' : 'notifications'}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-bold text-[#0d0d1b] dark:text-white">{n.title}</h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{n.message}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                      <div className="flex gap-2 mt-3">
                        {n.link && (
                          <Link href={n.link}>
                            <button className="text-sm text-theme-primary hover:text-theme-primary-hover">View</button>
                          </Link>
                        )}
                        {!n.read && (
                          <button onClick={() => markAsRead(n.id)} className="text-sm text-gray-500 hover:text-gray-700">
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
