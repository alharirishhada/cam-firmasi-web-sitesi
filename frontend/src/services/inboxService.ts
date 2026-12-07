import type { ContactMessage, ContactMessageInput, QuoteRequest, QuoteRequestInput } from '@/types'
import { apiRequest, isApiEnabled } from './apiClient'
import { createCollectionApi } from './collection'

const quoteCollection = createCollectionApi<QuoteRequest>('quotes', '/quotes', 'quo-')

function createReference() {
  return `VQ-${Date.now().toString().slice(-6)}`
}

export const quotesApi = {
  ...quoteCollection,

  async list() {
    return (await quoteCollection.list()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  /** Submits a custom glass request. Files are sent as multipart when the API is connected. */
  async submit(input: QuoteRequestInput, files: File[]): Promise<QuoteRequest> {
    const { consent: _consent, ...data } = input

    if (isApiEnabled) {
      const form = new FormData()
      form.append('payload', JSON.stringify(data))
      files.forEach((file) => form.append('attachments', file))
      return apiRequest<QuoteRequest>('/quotes', { method: 'POST', body: form })
    }

    return quoteCollection.create({ reference: createReference(), status: 'new', internalNote: '', data })
  },
}

const messageCollection = createCollectionApi<ContactMessage>('messages', '/messages', 'msg-')

export const messagesApi = {
  ...messageCollection,

  async list() {
    return (await messageCollection.list()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  async submit(input: ContactMessageInput): Promise<ContactMessage> {
    if (isApiEnabled) return apiRequest<ContactMessage>('/messages', { method: 'POST', body: input })
    return messageCollection.create({ ...input, status: 'unread' })
  },
}
