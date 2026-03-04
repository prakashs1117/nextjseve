import TracksManager from '@/components/admin/TracksManager';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function TracksPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Tracks & Topics
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage tracks/topics to categorize schedule sessions. Each session can belong to multiple tracks.
        </p>
      </div>

      <TracksManager eventSlug={slug} />
    </div>
  );
}
