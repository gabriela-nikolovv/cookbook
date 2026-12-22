// TEMPORARY: layout data for Stage 1. Delete in Stage 3, when Supabase replaces it.
import type { Recipe, Tag } from '../types/recipe'

const tag = (name: string): Tag => {
  const slug = name.toLowerCase()
  return { id: slug, name, slug }
}

const empty = {
  cover_image_path: null,
  preparation_time: null,
  cooking_time: null,
  servings: null,
  difficulty: null,
  status: 'published' as const,
  ingredients: [],
  cooking_blocks: [],
}

export const sampleRecipes: Recipe[] = [
  {
    ...empty,
    id: '1',
    title: 'Dark Chocolate Mousse',
    slug: 'dark-chocolate-mousse',
    description: 'No baking. Make it the evening before and let the fridge do the rest.',
    category: 'sweet',
    tags: [tag('Chocolate'), tag('Dessert'), tag('Fast')],
    preparation_time: 20,
    cooking_time: 5,
    servings: 4,
    difficulty: 'Easy',
    ingredients: [
      { id: 'i1', name: 'dark chocolate', quantity: '200', unit: 'g', description: '70% cocoa', position: 0 },
      { id: 'i2', name: 'whipping cream', quantity: '150', unit: 'ml', description: 'Cold', position: 1 },
      { id: 'i3', name: 'eggs', quantity: '3', unit: null, description: null, position: 2 },
      { id: 'i4', name: 'vanilla extract', quantity: '1', unit: 'tsp', description: null, position: 3 },
      { id: 'i5', name: 'sea salt', quantity: 'To taste', unit: null, description: null, position: 4 },
    ],
    cooking_blocks: [
      {
        id: 'b1',
        type: 'instruction',
        position: 0,
        content: {
          heading: 'Melt the chocolate',
          text: 'Break the chocolate into a bowl set over barely simmering water. Stir until smooth, then take it off the heat.',
          timer_seconds: 300,
        },
      },
      {
        id: 'b2',
        type: 'warning',
        position: 1,
        content: { text: 'Keep the water below the bowl. If it touches, the chocolate can seize.' },
      },
      {
        id: 'b3',
        type: 'instruction',
        position: 2,
        content: {
          heading: 'Add the yolks',
          text: 'Separate the eggs. Stir the yolks and vanilla into the chocolate while it is warm, not hot.',
        },
      },
      {
        id: 'b4',
        type: 'note',
        position: 3,
        content: { heading: 'On the eggs', text: 'Room temperature whites whip up faster and hold more air.' },
      },
      {
        id: 'b5',
        type: 'instruction',
        position: 4,
        content: {
          text: 'Whip the cream to soft peaks and the whites to firm peaks. Fold in the cream first, then the whites. Spoon into glasses and chill for at least four hours.',
        },
      },
    ],
  },
  {
    ...empty,
    id: '2',
    title: 'Lemon Roast Chicken',
    slug: 'lemon-roast-chicken',
    description: 'A whole bird, two lemons and a hot oven.',
    category: 'savory',
    tags: [tag('Chicken'), tag('Dinner')],
    preparation_time: 15,
    cooking_time: 75,
    servings: 4,
  },
  {
    ...empty,
    id: '3',
    title: 'Tomato and Basil Spaghetti',
    slug: 'tomato-basil-spaghetti',
    description: null,
    category: 'savory',
    tags: [tag('Pasta'), tag('Fast'), tag('Vegetarian')],
  },
  {
    ...empty,
    id: '4',
    title: 'Blueberry Oat Pancakes',
    slug: 'blueberry-oat-pancakes',
    description: 'Thick, soft and good cold too.',
    category: 'sweet',
    tags: [tag('Breakfast'), tag('Fast'), tag('Fruit')],
    preparation_time: 10,
    servings: 2,
  },
]
