import { customAlphabet } from 'nanoid';

// Código key externo: unifica los registros de una escuela. Formato: EDO-XXXXXXXX
const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const nano = customAlphabet(alfabeto, 8);

export function generarCodigoKey(): string {
  return `EDO-${nano()}`;
}

// Clave inicial temporal legible para el encargado
const nanoClave = customAlphabet('abcdefghijkmnpqrstuvwxyz23456789', 10);
export function generarClaveTemporal(): string {
  return nanoClave();
}
