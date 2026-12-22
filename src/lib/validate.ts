// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { LIMITES } from './core';

const bp = z.number().int().min(0).max(LIMITES.bp);
const dataIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const instanteIso = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);

const consultaSchema = z.object({
  id: z.string().trim().min(1).max(60),
  credencial: z.string().trim().min(1).max(LIMITES.credencial),
  instante: instanteIso,
  identificador: z.string().trim().min(1).max(LIMITES.identificador),
  retorno: z.enum(['integral', 'parcial', 'vazio']),
});

const parametrosSchema = z.object({
  multiploDesvioX100: z.number().int().min(100).max(5_000),
  tetoDia: z.number().int().min(1).max(100_000),
  horaInicioExpediente: z.number().int().min(0).max(23),
  horaFimExpediente: z.number().int().min(1).max(24),
  limiarForaHorarioBp: bp,
  limiarVaziasBp: bp,
  limiarIntegraisDia: z.number().int().min(1).max(100_000),
  fonte: z.string().trim().max(LIMITES.campo),
  atualizadoEm: dataIso, validade: dataIso,
});

const itemChecklistSchema = z.object({
  id: z.string().trim().min(1).max(60),
  descricao: z.string().trim().max(300),
  responsavel: z.string().trim().max(80),
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  orgao: z.string().trim().max(LIMITES.orgao),
  consultas: z.array(consultaSchema).max(LIMITES.consultas),
  parametros: parametrosSchema,
  checklist: z.array(itemChecklistSchema).max(LIMITES.checklist),
});

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
