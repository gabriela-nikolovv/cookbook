// Writes. The database and storage rules only allow these for the signed-in admin.
import { supabase } from '../lib/supabase'
import type { BlockDraft, DraftPhoto, Recipe, RecipeDraft, RecipeStatus, Tag } from '../types/recipe'
import { isWritten, usedBlocks, usedIngredients } from '../utils/draft'
import { languages } from '../utils/localize'
import { slugify } from '../utils/slug'
import { IMAGE_BUCKET } from './recipes'

const bucket = () => supabase.storage.from(IMAGE_BUCKET)

async function upload(folder: 'covers' | 'cooking', recipeId: string, blob: Blob): Promise<string> {
  const path = `${folder}/${recipeId}/${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`
  const { error } = await bucket().upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw new Error('A photo could not be uploaded. Check your connection and try again.')
  return path
}

/** A file left behind is not worth failing a save or delete over. */
async function removeFiles(paths: string[]) {
  if (paths.length) await bucket().remove(paths)
}

const imagePaths = (recipe: Recipe | null) =>
  recipe
    ? [
        recipe.cover_image_path,
        ...(recipe.gallery ?? []),
        ...recipe.cooking_blocks.map((block) => (block.content as { image_path?: string }).image_path),
      ].filter((path): path is string => Boolean(path))
    : []

function blockContent(block: BlockDraft, imagePath: string | null) {
  const { type, heading, text, caption } = block
  const photo = imagePath ? { image_path: imagePath, image_caption: caption.trim() || undefined } : {}
  const words = { heading: heading.trim() || undefined, text: text.trim() }
  if (type === 'image') return photo
  if (type !== 'instruction') return words
  return { ...words, ...photo }
}

/** Uploads new photos, stores the recipe, then deletes photos it no longer uses. Returns the slug. */
export async function saveRecipe(draft: RecipeDraft, status: RecipeStatus, before: Recipe | null): Promise<string> {
  const uploaded: string[] = []
  const kept: string[] = []
  // Both languages may use the same new photo; it is uploaded once.
  const placed = new Map<Blob, string>()
  const place = async (photo: DraftPhoto, folder: 'covers' | 'cooking') => {
    if (!photo) return null
    let path = 'path' in photo ? photo.path : placed.get(photo.blob)
    if (!path && 'blob' in photo) {
      path = await upload(folder, draft.id, photo.blob)
      placed.set(photo.blob, path)
      uploaded.push(path)
    }
    kept.push(path!)
    return path!
  }

  try {
    const cover = await place(draft.cover, 'covers')
    const gallery = []
    for (const photo of draft.gallery) gallery.push(await place(photo, 'covers'))
    const ingredients = []
    const blocks = []
    for (const language of languages) {
      const value = draft.texts[language]
      if (!isWritten(value)) continue
      for (const item of usedIngredients(value)) ingredients.push({ ...item, language, unit: item.spice ? 'spice' : '' })
      for (const block of usedBlocks(value)) {
        const photo = block.type === 'instruction' || block.type === 'image' ? block.photo : null
        blocks.push({ language, type: block.type, content: blockContent(block, await place(photo, 'cooking')) })
      }
    }
    const { en, bg } = draft.texts
    const { data, error } = await supabase.rpc('save_recipe', {
      recipe: {
        id: draft.id,
        title: en.title,
        description: en.description,
        notes: en.notes,
        title_bg: bg.title,
        description_bg: bg.description,
        notes_bg: bg.notes,
        category: draft.category,
        cover_image_path: cover,
        gallery,
        status,
        tag_ids: draft.tagIds,
        ingredients,
        cooking_blocks: blocks,
      },
    })
    if (error) throw new Error(`The recipe could not be saved: ${error.message}`)
    await removeFiles(imagePaths(before).filter((path) => !kept.includes(path)))
    return data as string
  } catch (problem) {
    await removeFiles(uploaded)
    throw problem
  }
}

export async function deleteRecipe(id: string): Promise<void> {
  const files: string[] = []
  for (const folder of [`covers/${id}`, `cooking/${id}`]) {
    const { data } = await bucket().list(folder)
    files.push(...(data ?? []).map((file) => `${folder}/${file.name}`))
  }
  const { error } = await supabase.from('recipes').delete().eq('id', id)
  if (error) throw new Error('The recipe could not be deleted.')
  await removeFiles(files)
}

function tagError(error: { code?: string }) {
  return new Error(error.code === '23505' ? 'That tag already exists.' : 'The tag could not be saved.')
}

const tagFields = (name: string, nameBg: string) => ({
  name: name.trim(),
  name_bg: nameBg.trim() || null,
  slug: slugify(name),
})

export async function createTag(name: string, nameBg: string): Promise<Tag> {
  const { data, error } = await supabase.from('tags').insert(tagFields(name, nameBg)).select('id,name,name_bg,slug').single()
  if (error) throw tagError(error)
  return data
}

export async function renameTag(id: string, name: string, nameBg: string): Promise<void> {
  const { error } = await supabase.from('tags').update(tagFields(name, nameBg)).eq('id', id)
  if (error) throw tagError(error)
}

export async function deleteTag(id: string): Promise<void> {
  const { error } = await supabase.from('tags').delete().eq('id', id)
  if (error) throw new Error('The tag could not be deleted.')
}
