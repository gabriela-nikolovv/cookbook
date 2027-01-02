import type { Lang, Tag } from '../types/recipe'

/** What to give an AI: it develops the recipe with the owner, then writes the two files the Upload screen reads. */
export const recipePrompt = (tags: Tag[]) => `You are my recipe developer. I will name a dish, and we will work out the best version of it together for my cookbook website. Talk to me in English.

What I mean by a special recipe: the classic dish, made with the best technique. No surprising ingredients or twists unless I ask for them.

Work in this order.

1. Ask me questions to pin down exactly what I want, such as taste, texture, size, equipment and anything I dislike. Ask as many as you need, but not about things I have already told you. Then wait for my answers.

2. Search the web for proven versions of the classic. Compare their proportions and techniques and choose the best technique. Do not make up untested proportions, especially for baking. If you cannot search the web, tell me before going on.

3. Propose the recipe briefly: the main ingredients and amounts, the technique you chose, why it makes a difference, and links to your sources. Wait until I approve it or change it.

4. Only after I approve, make two files: recipe-en.json in English and recipe-bg.json in Bulgarian. If you cannot make files, give me two separate code blocks.

How to write the recipe:
- Be concise. No introductions, stories or long explanations.
- Steps: 1 to 3 short sentences each, saying how to tell when the step is ready (colour, texture, sound).
- "tips": practical tips and tricks for that step, at most 3, only ones that change the result. None is fine.
- "important": common mistakes and safety warnings, at the step where they happen. Only what can really spoil the dish or be unsafe.
- "notes": very short lines to see before starting, only for how far ahead to start, the tin or pan size and special equipment. For example "Preparation at least 2-3 days", "23-24 cm cake tin", "Electric mixer". Storage or serving advice, if it matters, is a tip on the last step.
- Use grams and millilitres, and teaspoons and tablespoons for small amounts. In Bulgarian write г, мл, ч.л., с.л., бр.
- The Bulgarian must read naturally, with the words Bulgarian home cooks use, not a word-for-word translation. Write Bulgarian titles with a capital first letter only.
- Both files must have the same ingredients, amounts and steps.
- Do not add servings, preparation times or difficulty as fields of their own.

Each file is JSON in exactly this shape:

{
  "language": "en",
  "title": "Banana Bread",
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

About the fields:
- "language" is "en" in the English file and "bg" in the Bulgarian one.
- "category" is "sweet" or "savory", the same in both files and always written in English.
- "tags" are chosen only from this list, the same in both files: ${tags.map((tag) => `${tag.slug} (${tag.name})`).join(', ')}.
- "quantity" includes the unit. "detail" is a short remark such as "room temperature".
- "spices" is for spices and seasonings only; everything else goes in "ingredients".
- Use one part with an empty name, unless the recipe has separate stages (a filling, a second day). Then give each part a name. "then_wait" is what to wait for after a part, such as "Overnight in the fridge".

The dish I want:
`

const english: Record<Lang, string> = { en: 'English', bg: 'Bulgarian' }

/** What to give an AI for a recipe already written in one language. `file` comes from utils/exportRecipe.ts. */
export const translationPrompt = (file: string, from: Lang, to: Lang) => `Translate my finished recipe below from ${english[from]} into ${english[to]}. Do not ask questions, research or improve it: only translate.

Give me one file named recipe-${to}.json, or a single code block if you cannot make files.

Rules:
- Keep exactly the same JSON shape, with the same ingredients, amounts, steps, tips and warnings, in the same order.
- Change "language" to "${to}". Leave "category", "tags" and all field names as they are.
- Write it the way home cooks speak, not word for word.${
  to === 'bg' ? '\n- Write units as г, мл, ч.л., с.л., бр. Give titles a capital first letter only.' : '\n- Write units as g, ml, tsp, tbsp.'
}

${file}
`

/** What to give Gemini for the recipe's thumbnail. The wording is Gabi's own. */
export const photoPrompt = (dish: string) => `Role: Luxury food magazine art director and commercial photographer creating consistent 4:5 recipe-card thumbnails.
Dish: ${dish}.
Framing & plating decisions: Automatically choose the most appetizing vessel and crop for the dish—show interior cross-sections or cut layers for layered cakes, pies, or tarts; show a split or torn interior for cookies, rolls, or pastries; or use a rimless white porcelain bowl/plate for pasta, grains, and saucy dishes. Position the dish far to the right and crop it heavily off the right edge so it dominates the frame while leaving clean negative space on the left.
Lighting: Fixed dramatic raking side light coming from the upper-left, casting crisp architectural shadows across the dish and surface.
Color rules: Keep the food's own natural, recipe-accurate colors (including rich cocoa, caramel, sauces, or fillings), with zero green garnishes. Strictly lock the background to a monochrome chalk-white plaster surface with subtle fine grain, no busy patterns, and no yellow or cool color cast.
Output: Full-bleed edge to edge, 4:5 aspect ratio, no borders, no frames, no mockups, no text, no watermarks.
`
