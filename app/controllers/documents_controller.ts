import Document from '#models/document'
import { uploadDocumentsValidator } from '#validators/document'
import { cuid } from '@adonisjs/core/helpers'
import { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { unlink } from 'node:fs/promises'

export default class DocumentsController {
  // download file
  async download({ params, response }: HttpContext) {
    const document = await Document.findOrFail(params.id)
    const filePath = app.makePath('storage', document.path)

    return response
      .header('Content-Disposition', `attachment; filename="${document.name}"`)
      .download(filePath)
  }

  // resource
  async index({ inertia }: HttpContext) {
    const documents = await Document.query()
      .withCount('chunks')
      .withCount('chunks', (q) => q.whereNotNull('chunk_embedding').as('chunks_embedding_count'))
      .orderBy('created_at', 'desc')
    return inertia.render('documents/index', { documents })
  }

  async create({ inertia }: HttpContext) {
    return inertia.render('documents/create')
  }

  async store({ request, response }: HttpContext) {
    const payload = await request.validateUsing(uploadDocumentsValidator)
    const documents = payload.documents

    for (const file of documents) {
      const fileName = `${cuid()}.${file.extname}`

      await file.move(app.makePath('storage/uploads'), {
        name: fileName,
      })

      await Document.create({
        name: file.clientName, // tên gốc
        path: `uploads/${fileName}`, // relative path
      })
    }

    return response.redirect().toRoute('documents.index')
  }

  // async show({ params }: HttpContext) {}
  // async edit({ params }: HttpContext) {}
  // async update({ params, request }: HttpContext) {}

  async destroy({ params, response }: HttpContext) {
    const document = await Document.findOrFail(params.id)
    const filePath = app.makePath('storage', document.path)

    try {
      await unlink(filePath)
    } catch (error: any) {
      // Nếu file không tồn tại thì bỏ qua
      if (error.code !== 'ENOENT') {
        throw error
      }
    }

    await document.delete()

    return response.redirect().back()
  }
}
