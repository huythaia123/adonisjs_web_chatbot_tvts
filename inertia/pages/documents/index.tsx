import { Button } from '@/components/ui/button'
import { TDocument } from '@/index'
import DashboardLayout from '@/layouts/dashboard-layout'
import { router, usePage } from '@inertiajs/react'
import { CheckIcon } from 'lucide-react'
import { useEffect } from 'react'
import toast from 'react-hot-toast'

type PageProps = { documents: TDocument[]; flash: { success?: string; error?: string } }

export default function IndexDocuments() {
  const { documents, flash } = usePage<PageProps>().props

  useEffect(() => {
    if (flash?.error) toast.error(flash.error)
    if (flash?.success) toast.success(flash.success)
  }, [flash])

  return (
    <div className="space-y-6 p-4">
      <div className="space-x-4">
        <Button onClick={() => router.visit('/documents/create')}>Upload document</Button>
        <Button onClick={() => router.post('/documents/embedding')}>Embedding</Button>
      </div>

      <div className="space-y-2">
        {documents.length === 0 && (
          <p className="text-muted-foreground">Chưa có file nào được upload</p>
        )}

        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="flex items-center gap-2 font-medium">
                {doc.name}
                {doc.meta?.chunks_count > 0 &&
                  doc.meta?.chunks_count == doc.meta?.chunks_embedding_count && (
                    <span className="block size-5 flex-none rounded-full bg-green-500 p-0.5 text-white">
                      <CheckIcon className="size-4" />
                    </span>
                  )}
              </p>
              <div className="space-x-4">
                <span className="text-muted-foreground text-sm">{doc.path}</span>
                {doc.meta?.chunks_count >= 0 && (
                  <span className="text-muted-foreground text-sm">
                    Chunk: {doc.meta?.chunks_count}
                  </span>
                )}
                {doc.meta?.chunks_embedding_count >= 0 && (
                  <span className="text-muted-foreground text-sm">
                    Embeded: {doc.meta?.chunks_embedding_count} chunks
                  </span>
                )}
              </div>
            </div>

            <div className="space-x-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(`/storage/${doc.path}`, '_blank')}
              >
                View
              </Button>

              {doc?.meta?.chunks_count <= 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.post(`/documents/${doc.id}/chunks`)}
                >
                  Chunk
                </Button>
              )}

              {/* <Button size="sm" variant="outline">
                Embedding
              </Button> */}

              <Button
                size="sm"
                variant="outline"
                onClick={() => (window.location.href = `/documents/${doc.id}/download`)}
              >
                Download
              </Button>

              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (confirm('Bạn có chắc muốn xóa file này?')) {
                    router.delete(`/documents/${doc.id}`)
                  }
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

IndexDocuments.layout = (page: React.ReactNode) => (
  <DashboardLayout title="IndexDocuments" breadcrumbs={[{ title: 'IndexDocuments' }]}>
    {page}
  </DashboardLayout>
)
