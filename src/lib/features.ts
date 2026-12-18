// Interruptor de la IA. Mientras sea false, la ruta /api/ai responde 404.
// Activarlo NO basta para usar IA: hoy no hay ningún código que llame a un proveedor.
export const FEATURES = {
  AI_ASSISTANT: false,
} as const;
