import vine from '@vinejs/vine'

export const uploadDocumentsValidator = vine.compile(
  vine.object({
    documents: vine.array(vine.file({ extnames: ['txt'] })).minLength(1),
  })
)
