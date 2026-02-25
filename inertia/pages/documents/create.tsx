import DashboardLayout from '@/layouts/dashboard-layout'
import { useForm } from '@inertiajs/react'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function CreateDocument() {
  const { data, setData, post, processing, errors } = useForm({
    documents: [] as File[],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    post('/documents', {
      forceFormData: true,
    })
  }

  return (
    <div className="p-4">
      <div>CreateDocument</div>

      <div>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field data-invalid={!!errors.documents}>
              <FieldLabel htmlFor="documents">Upload tài liệu (.txt)</FieldLabel>

              <Input
                id="documents"
                type="file"
                name="documents"
                multiple
                accept=".txt"
                onChange={(e) => {
                  if (e.target.files) {
                    setData('documents', Array.from(e.target.files))
                  }
                }}
                aria-invalid={!!errors.documents}
              />

              <FieldError>{errors.documents}</FieldError>
            </Field>

            <Button type="submit" disabled={processing}>
              {processing ? 'Đang upload...' : 'Upload'}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </div>
  )
}

CreateDocument.layout = (page: React.ReactNode) => (
  <DashboardLayout
    title="CreateDocument"
    breadcrumbs={[{ title: 'IndexDocuments', href: '/documents' }, { title: 'CreateDocument' }]}
  >
    {page}
  </DashboardLayout>
)
