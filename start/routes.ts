/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { HttpContext } from '@adonisjs/core/http'
import router from '@adonisjs/core/services/router'

router.get('/', ({ response }: HttpContext) => response.redirect().toRoute('documents.index'))

router.post('documents/embedding', '#controllers/document_chunks_controller.embedding')
router.get('documents/:id/download', '#controllers/documents_controller.download')
router.post('documents/:id/chunks', '#controllers/document_chunks_controller.chunks')
router
  .resource('documents', '#controllers/documents_controller')
  .only(['index', 'create', 'store', 'destroy'])

router.get('chats', '#controllers/chats_controller.chatPage').as('chat.page')
router.post('chats', '#controllers/chats_controller.chat').as('chat')
