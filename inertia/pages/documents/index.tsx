import { Button } from '@/components/ui/button'
import { TDocument } from '@/index'
import DashboardLayout from '@/layouts/dashboard-layout'
import { router, usePage } from '@inertiajs/react'

type PageProps = { documents: TDocument[] }

export default function IndexDocuments() {
  const { documents } = usePage<PageProps>().props

  return (
    <div className="space-y-6 p-4">
      <div>
        <Button onClick={() => router.visit('/documents/create')}>Upload document</Button>
      </div>

      <div className="space-y-2">
        {documents.length === 0 && (
          <p className="text-muted-foreground">Chưa có file nào được upload</p>
        )}

        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="font-medium">{doc.name}</p>
              <p className="text-muted-foreground text-sm">{doc.path}</p>
            </div>

            <div className="space-x-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(`/storage/${doc.path}`, '_blank')}
              >
                Xem
              </Button>

              <Button size="sm" variant="outline">
                Chunk
              </Button>

              <Button size="sm" variant="outline">
                Embedding
              </Button>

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
