// STUB: no llama a ninguna IA, no usa claves y no genera costos.

export type Suggestion = { missing: string[]; available: string[] };

export async function suggestMissingIngredients(recipeId: string, houseId: number): Promise<Suggestion> {
  // FUTURO, paso 1 (sin IA, solo SQL): comparar la receta con el inventario
  //   1. Leer recipe_ingredients de recipeId, verificando que la receta sea de houseId
  //   2. Comparar con inventory_items de esa casa
  //   3. status 'out' o inexistente = falta; 'have' o 'low' = disponible
  //
  // FUTURO, paso 2 (opcional, con IA): pedir ideas de recetas
  //   - Clave en .env.local: AI_API_KEY=...   (nunca con prefijo NEXT_PUBLIC_)
  //   - Llamar al proveedor SOLO desde el servidor
  //   - Antes: limitar pedidos por día y por casa
  //
  // const res = await fetch(URL_DEL_PROVEEDOR, {
  //   method: 'POST',
  //   headers: { Authorization: `Bearer ${process.env.AI_API_KEY}` },
  //   body: JSON.stringify({ /* formato según el proveedor */ }),
  // });

  void recipeId;
  void houseId;
  return { missing: [], available: [] };
}
