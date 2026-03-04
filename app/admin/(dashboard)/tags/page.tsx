import TagsManager from '@/components/admin/TagsManager';

export default function AdminTagsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Tags</h1>
        <p className="text-gray-500 mt-2">Manage event tags and categories</p>
      </div>

      <TagsManager />
    </div>
  );
}
