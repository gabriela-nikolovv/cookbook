// Writes. The database and storage rules only allow these for the signed-in admin.
import { supabase } from '../lib/supabase'
import type { BlockDraft, DraftPhoto, Recipe, RecipeDraft, RecipeStatus, Tag } from '../types/recipe'
import { usedBlocks, usedIngredients } from '../utils/draft'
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
        ...recipe.cooking_blocks.map((block) => (block.content as { image_path?: string }).image_path),
      ].filter((path): path is string => Boolean(path))
    : []

function blockContent(block: BlockDraft, imagePath: string | null) {
  const { type, heading, text, caption, timerMinutes } = block
  const photo = imagePath ? { image_path: imagePath, image_caption: caption.trim() || undefined } : {}
  const words = { heading: heading.trim() || undefined, text: text.trim() }
  if (type === 'image') return photo
  if (type !== 'instruction') return words
  return { ...words, ...photo, timer_seconds: timerMinutes ? Math.round(Number(timerMinutes) * 60) : undefined }
}

/** Uploads new photos, stores the recipe, then deletes photos it no longer uses. Returns the slug. */
export async function saveRecipe(draft: RecipeDraft, status: RecipeStatus, before: Recipe | null): Promise<string> {
  const uploaded: string[] = []
  const kept: string[] = []
  const place = async (photo: DraftPhoto, folder: 'covers' | 'cooking') => {
    if (!photo) return null
    const path = 'path' in photo ? photo.path : await upload(folder, draft.id, photo.blob)
    if (!('path' in photo)) uploaded.push(path)
    kept.push(path)
    return path
  }

  try {
    const cover = await place(draft.cover, 'covers')
    const blocks = []
    for (const block of usedBlocks(draft)) {
      const photo = block.type === 'instruction' || block.type === 'image' ? block.photo : null
      blocks.push({ type: block.type, content: blockContent(block, await place(photo, 'cooking')) })
    }
    const number = (value: string) => (value ? Number(value) : null)
    const { data, error } = await supabase.rpc('save_recipe', {
      recipe: {
        id: draft.id,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        cover_image_path: cover,
        preparation_time: number(draft.preparationTime),
        cooking_time: number(draft.cookingTime),
        servings: number(draft.servings),
        difficulty: draft.difficulty,
        status,
        tag_ids: draft.tagIds,
        ingredients: usedIngredients(draft),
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

const tagFields = (name: string) => ({ name: name.trim(), slug: slugify(name) })

export async function createTag(name: string): Promise<Tag> {
  const { data, error } = await supabase.from('tags').insert(tagFields(name)).select('id,name,slug').single()
  if (error) throw tagError(error)
  return data
}

export async function renameTag(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('tags').update(tagFields(name)).eq('id', id)
  if (error) throw tagError(error)
}

export async function deleteTag(id: string): Promise<void> {
  const { error } = await supabase.from('tags').delete().eq('id', id)
  if (error) throw new Error('The tag could not be deleted.')
}
