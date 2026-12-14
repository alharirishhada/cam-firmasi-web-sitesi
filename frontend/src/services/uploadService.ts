import { apiRequest } from './apiClient'

/** Uploads images to the API (Cloudinary in production) and returns their public URLs. */
export async function uploadImages(files: File[]): Promise<string[]> {
  const form = new FormData()
  files.forEach((file) => form.append('images', file))
  const { urls } = await apiRequest<{ urls: string[] }>('/uploads', { method: 'POST', body: form })
  return urls
}
