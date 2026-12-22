/**
 * Helper de compatibilidad para campos JSON en MySQL
 * 
 * En PostgreSQL se usan campos String[] (arrays nativos).
 * En MySQL estos campos son Json (almacenados como JSON).
 * 
 * Este helper normaliza la lectura/escritura para que el código
 * funcione igual independientemente del motor de base de datos.
 */

/**
 * Convierte un valor Json de Prisma a un array de strings.
 * Maneja: null, undefined, string (parse), array directo.
 */
export function jsonToStringArray(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [value];
    }
  }
  return [];
}

/**
 * Prepara un array para ser guardado en un campo Json de MySQL.
 * Si el array está vacío, retorna [] (JSON válido).
 */
export function stringArrayToJson(value: string[] | undefined | null): string[] {
  if (!value || !Array.isArray(value)) return [];
  return value;
}
