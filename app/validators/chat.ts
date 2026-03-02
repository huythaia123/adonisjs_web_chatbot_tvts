import vine from '@vinejs/vine'

export const chatMessageValidator = vine.compile(
  vine.object({
    message: vine.string().minLength(1),
  })
)
