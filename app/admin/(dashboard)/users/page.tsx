import UserManagementList from '@/components/admin/UserManagementList';

export default function UserManagementPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          User Management
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage user accounts and permissions
        </p>
      </div>

      <UserManagementList />
    </div>
  );
}
