// Validação Zod: renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import {
  checklistPadrao, LIMITES, parametrosPadrao, type Estado,
} from './core';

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

/**
 * Migração de estado entre versões (camada 28 da matriz de testes).
 *
 * Versão 1 (atual): passa pelo schema como está. Legado sem campo
 * `versao` ou com `versao: 0` (formato anterior ao checklist e aos
 * parâmetros completos): os campos ausentes recebem os padrões
 * declarados de hoje e o resultado inteiro é revalidado pelo schema
 * da versão 1, campo a campo, antes de ser aceito. Versão futura
 * (maior que 1) nunca é rebaixada em silêncio: devolve null e o
 * chamador trata como ilegível, com quarentena datada no desktop.
 * Qualquer outro formato devolve null sem tocar no dado original.
 */
export function migrarEstado(bruto: unknown): Estado | null {
  if (typeof bruto !== 'object' || bruto === null || Array.isArray(bruto)) {
    return null;
  }
  const registro = bruto as Record<string, unknown>;
  const versao = registro.versao;
  if (versao === 1) {
    const parsed = estadoSchema.safeParse(bruto);
    return parsed.success ? parsed.data : null;
  }
  if (versao !== undefined && versao !== 0) return null;
  const parametrosLegado = (
    typeof registro.parametros === 'object' && registro.parametros !== null
    && !Array.isArray(registro.parametros)
  ) ? registro.parametros as Record<string, unknown> : {};
  const candidato = {
    versao: 1 as const,
    orgao: registro.orgao ?? '',
    consultas: registro.consultas ?? [],
    parametros: { ...parametrosPadrao(), ...parametrosLegado },
    checklist: registro.checklist ?? checklistPadrao(),
  };
  const parsed = estadoSchema.safeParse(candidato);
  return parsed.success ? parsed.data : null;
}

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    return migrarEstado(JSON.parse(texto));
  } catch {
    return null;
  }
}
