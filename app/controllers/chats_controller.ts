import RagService from '#services/rag_service'
import { chatMessageValidator } from '#validators/chat'
import type { HttpContext } from '@adonisjs/core/http'

export default class ChatsController {
  private ragService = new RagService()

  chatPage({ inertia }: HttpContext) {
    return inertia.render('chatsbot/chat')
  }

  async chat({ request, response }: HttpContext) {
    const { message } = await request.validateUsing(chatMessageValidator)
    const answer = await this.ragService.answerQuestion(message)

    // return response.redirect().back()
    return { answer }
  }
}
