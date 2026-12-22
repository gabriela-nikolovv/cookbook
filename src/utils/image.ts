const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_INPUT = 25 * 1024 * 1024
const MAX_UPLOAD = 5 * 1024 * 1024 // same limit as the storage bucket
const MAX_SIDE = 2000

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82))

/** Checks a chosen photo, shrinks it and converts it to WebP (JPEG where WebP cannot be written). */
export async function prepareImage(file: File): Promise<Blob> {
  if (!TYPES.includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP photo.')
  if (file.size > MAX_INPUT) throw new Error('That photo is over 25 MB. Choose a smaller one.')

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('That photo could not be read.')
  })
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff' // for transparent areas, if saved as JPEG
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  let blob = await encode(canvas, 'image/webp')
  if (blob?.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg')
  if (!blob || blob.size > MAX_UPLOAD) throw new Error('That photo is too large even after shrinking.')
  return blob
}
