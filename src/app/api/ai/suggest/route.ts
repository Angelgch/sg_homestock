import { NextResponse } from 'next/server';
import { FEATURES } from '@/lib/features';
import { fail, getHouseId, isId } from '@/lib/api';
import { suggestMissingIngredients } from '@/lib/ai/suggest';

export async function GET(req: Request) {
  if (!FEATURES.AI_ASSISTANT) return fail('Función no disponible', 404);

  const recipeId = new URL(req.url).searchParams.get('recipeId') ?? '';
  if (!isId(recipeId)) return fail('Receta inválida');
  return NextResponse.json(await suggestMissingIngredients(recipeId, await getHouseId()));
}
