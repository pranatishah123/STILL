import type { ExtractedMemory } from '../types/memory'
import { USE_MOCK } from '../config'
import { ApiError, apiPost } from './api'
import { normalizeExtraction } from './normalizeExtraction'

const MAX_IMAGE_SIZE = 8 * 1024 * 1024
const MAX_IMAGE_SIDE = 1280
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function getMockExtraction(): ExtractedMemory {
  return {
    tradition: 'Making a special Christmas cake',
    occasion: 'Christmas',
    associated_person: 'mother',
    known_details: [
      { text: 'She soaked the fruits beforehand', source: 'from_memory' },
      { text: 'She added orange zest', source: 'from_memory' },
    ],
    missing_details: [
      { text: 'ingredient quantities', source: 'unknown' },
      { text: 'decoration details', source: 'unknown' },
    ],
  }
}

function resizeImageToJpegBase64(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file)

  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)

      const { naturalWidth, naturalHeight } = image
      if (!naturalWidth || !naturalHeight) {
        reject(new ApiError("We couldn't read that photo. Please choose another image."))
        return
      }

      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(naturalWidth, naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(naturalHeight * scale))

      const context = canvas.getContext('2d')
      if (!context) {
        reject(new ApiError("We couldn't prepare that photo. Please try another image."))
        return
      }

      try {
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
        if (!base64) {
          throw new ApiError("We couldn't prepare that photo. Please try another image.")
        }
        resolve(base64)
      } catch (error) {
        reject(error instanceof ApiError
          ? error
          : new ApiError("We couldn't prepare that photo. Please try another image."))
      }
    }

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new ApiError("We couldn't read that photo. Please choose another image."))
    }

    image.src = objectUrl
  })
}

// Extraction requests live here. Mock mode: VITE_USE_MOCK=true; real mode calls the text and image endpoints.
export async function extractMemory(text: string): Promise<ExtractedMemory> {
  if (USE_MOCK) {
    await new Promise((resolve) => window.setTimeout(resolve, 1200))
    return getMockExtraction()
  }

  const raw = await apiPost<unknown>('/memories/extract', { text })
  return normalizeExtraction(raw, text)
}

export async function extractMemoryFromImage(file: File): Promise<ExtractedMemory> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new ApiError('Please choose a JPEG, PNG, or WebP image.')
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new ApiError('Please choose a photo smaller than 8 MB.')
  }

  const imageBase64 = await resizeImageToJpegBase64(file)

  if (USE_MOCK) {
    await new Promise((resolve) => window.setTimeout(resolve, 1500))
    return getMockExtraction()
  }

  const raw = await apiPost<unknown>(
    '/memories/extract-image',
    { imageBase64, mediaType: 'image/jpeg' },
    { timeoutMs: 40_000 },
  )
  return normalizeExtraction(raw)
}