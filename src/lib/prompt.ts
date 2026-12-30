import type { Tag } from '../types/recipe'

/** What to give an AI so that it writes the two files the Upload screen reads. */
export const recipePrompt = (tags: Tag[]) => `Turn my recipe into two files for my cookbook website: one in English and one in Bulgarian.
Name them recipe-en.json and recipe-bg.json. If you cannot make files, give me two separate code blocks.

Each file is JSON in exactly this shape:

{
  "language": "en",
  "title": "Banana bread",
  "description": "One short line about the dish.",
  "category": "sweet",
  "tags": ["cake"],
  "ingredients": [{ "name": "Flour", "quantity": "250 g", "detail": "" }],
  "spices": [{ "name": "Cinnamon", "quantity": "1 tsp", "detail": "" }],
  "notes": ["25 cm loaf tin"],
  "parts": [
    {
      "name": "",
      "steps": [{ "title": "Mix", "text": "What to do.", "tips": [], "important": [] }],
      "then_wait": ""
    }
  ]
}

Rules:
- "language" is "en" in the English file and "bg" in the Bulgarian one.
- "category" is "sweet" or "savory", the same in both files and always written in English.
- "tags" are chosen only from this list, the same in both files: ${tags.map((tag) => `${tag.slug} (${tag.name})`).join(', ')}.
- The unit goes inside "quantity". Use grams and millilitres. In Bulgarian use г, мл, с.л., ч.л., бр.
- "spices" is for spices and seasonings only; everything else goes in "ingredients".
- Use one part with an empty name, unless the recipe has separate stages (a filling, a second day). Then give each part a name. "then_wait" is what to wait for after a part, such as "Overnight in the fridge".
- "tips" are helpful hints and "important" are warnings. Leave them empty if I gave none.
- The Bulgarian must read naturally, with the words Bulgarian home cooks use, not a word-for-word translation. Write titles with a capital first letter only.
- Do not add servings, preparation times or difficulty.
- Do not invent ingredients, amounts, temperatures or steps. If something important is missing or unclear, ask me first.

My recipe:
`
