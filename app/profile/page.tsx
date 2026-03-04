import { redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';
import { AppLayout } from '@/components/layout/AppLayout';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await requireSession();

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email??'' },
    include: {
      _count: {
        select: {
          registrations: true,
        },
      },
    },
  });

  if (!user) {
    redirect('/auth/signin');
  }

  const upcomingRegistrations = await prisma.registration.count({
    where: {
      userId: user.id,
      event: {
        startTime: {
          gte: new Date(),
        },
      },
    },
  });

  return (
    <AppLayout title="Profile">
      <div className="bg-hero-gradient min-h-screen">
        <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-[#0d0d1b] dark:text-white mb-2">
              My Profile
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your account and view your event registrations
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Username
                </span>
                <span className="material-symbols-outlined text-theme-primary text-2xl">
                  person
                </span>
              </div>
              <div className="text-2xl font-bold text-[#0d0d1b] dark:text-white">
                {user.username}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Events
                </span>
                <span className="material-symbols-outlined text-green-600 text-2xl">
                  confirmation_number
                </span>
              </div>
              <div className="text-2xl font-bold text-[#0d0d1b] dark:text-white">
                {user._count.registrations}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Upcoming
                </span>
                <span className="material-symbols-outlined text-orange-600 text-2xl">
                  event
                </span>
              </div>
              <div className="text-2xl font-bold text-[#0d0d1b] dark:text-white">
                {upcomingRegistrations}
              </div>
            </GlassCard>
          </div>

          {/* Account Information */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-theme-primary">
                account_circle
              </span>
              Account Information
            </h2>

            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <span className="material-symbols-outlined text-theme-primary text-2xl">
                  mail
                </span>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                  <p className="font-semibold text-[#0d0d1b] dark:text-white">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <span className="material-symbols-outlined text-theme-primary text-2xl">
                  badge
                </span>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Username</p>
                  <p className="font-semibold text-[#0d0d1b] dark:text-white">{user.username}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <span className="material-symbols-outlined text-theme-primary text-2xl">
                  admin_panel_settings
                </span>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Role</p>
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold mt-1 ${
                    user.role === 'ADMIN'
                      ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  }`}>
                    {user.role}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <span className="material-symbols-outlined text-theme-primary text-2xl">
                  calendar_today
                </span>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Member Since</p>
                  <p className="font-semibold text-[#0d0d1b] dark:text-white">
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {user.company && (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                  <span className="material-symbols-outlined text-theme-primary text-2xl">
                    business
                  </span>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Company</p>
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">{user.company}</p>
                  </div>
                </div>
              )}

              {user.designation && (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                  <span className="material-symbols-outlined text-theme-primary text-2xl">
                    work
                  </span>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Designation</p>
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">{user.designation}</p>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/profile/registrations" className="flex-1">
              <button className="w-full flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
                <span className="material-symbols-outlined text-xl">confirmation_number</span>
                View My Registrations
              </button>
            </Link>
            {user.role === 'ADMIN' && (
              <Link href="/admin" className="flex-1">
                <button className="w-full flex items-center justify-center gap-2 h-12 px-5 rounded-xl border-2 border-theme-primary text-theme-primary font-semibold hover:bg-theme-primary/5 transition-colors">
                  <span className="material-symbols-outlined text-xl">admin_panel_settings</span>
                  Admin Panel
                </button>
              </Link>
            )}
          </div>

          {/* Quick Actions Card */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-theme-primary">
                bolt
              </span>
              Quick Actions
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/events">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-theme-primary hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-theme-primary text-2xl">
                    explore
                  </span>
                  <div>
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">Browse Events</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Find upcoming events</p>
                  </div>
                </div>
              </Link>

              <Link href="/schedule">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-theme-primary hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-theme-primary text-2xl">
                    schedule
                  </span>
                  <div>
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">View Schedule</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Check event agenda</p>
                  </div>
                </div>
              </Link>

              <Link href="/tickets">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-theme-primary hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-theme-primary text-2xl">
                    local_activity
                  </span>
                  <div>
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">My Tickets</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Access QR codes</p>
                  </div>
                </div>
              </Link>

              <Link href="/api/auth/signout">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all cursor-pointer">
                  <span className="material-symbols-outlined text-red-600 text-2xl">
                    logout
                  </span>
                  <div>
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">Sign Out</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">End your session</p>
                  </div>
                </div>
              </Link>
            </div>
          </GlassCard>
        </div>
    </div>
      </div>
    </AppLayout>
  );
}
