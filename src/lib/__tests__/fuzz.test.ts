import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  analisar, estadoExemplo, exportarCsv, importarCsv,
  type Consulta, type Retorno,
} from '../core';

const consultaArb = (indice: number) => fc.record({
  id: fc.constant(`fuzz-${indice}`),
  credencial: fc.constantFrom('balcao', 'lote-noturno', 'auditoria'),
  instante: fc.tuple(
    fc.integer({ min: 3, max: 28 }),
    fc.integer({ min: 0, max: 23 }),
    fc.integer({ min: 0, max: 59 }),
  ).map(([dia, hora, minuto]) =>
    `2026-08-${String(dia).padStart(2, '0')}T${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}:00`),
  identificador: fc.string({ minLength: 1, maxLength: 30 })
    .filter((s) => !s.includes(';')),
  retorno: fc.constantFrom<Retorno>('integral', 'parcial', 'vazio'),
}) as fc.Arbitrary<Consulta>;

describe('fuzz e propriedades', () => {
  it('totais são inteiros, não negativos e coerentes', () => {
    fc.assert(fc.property(
      fc.array(consultaArb(0), { minLength: 0, maxLength: 120 }),
      (consultas) => {
        const estado = { ...estadoExemplo(), consultas };
        const r = analisar(estado);
        expect(r.totalConsultas).toBe(consultas.length);
        expect(r.totalIntegrais + r.totalParciais + r.totalVazias)
          .toBe(r.totalConsultas);
        expect(r.porHora.reduce((s, n) => s + n, 0)).toBe(r.totalConsultas);
        for (const c of r.credenciais) {
          expect(Number.isInteger(c.pontuacao)).toBe(true);
          expect(c.pontuacao).toBeGreaterThanOrEqual(0);
          expect(c.pontuacao).toBeLessThanOrEqual(100);
          expect(c.integrais + c.parciais + c.vazias).toBe(c.total);
          expect(c.foraHorario).toBeLessThanOrEqual(c.total);
          expect(c.identificadoresDistintos).toBeLessThanOrEqual(c.total);
        }
        expect(exportarCsv(estado).split('\n').length)
          .toBe(r.credenciais.length + 1);
      },
    ));
  });

  it('limiar de desvio maior nunca sinaliza mais credenciais (metamórfico)', () => {
    fc.assert(fc.property(
      fc.array(consultaArb(1), { minLength: 20, maxLength: 120 }),
      (consultas) => {
        const base = estadoExemplo();
        const sensivel = analisar({
          ...base, consultas,
          parametros: { ...base.parametros, multiploDesvioX100: 150 },
        });
        const conservador = analisar({
          ...base, consultas,
          parametros: { ...base.parametros, multiploDesvioX100: 900 },
        });
        const pontos = (r: typeof sensivel) =>
          r.credenciais.reduce((s, c) => s + c.pontuacao, 0);
        expect(pontos(conservador)).toBeLessThanOrEqual(pontos(sensivel));
      },
    ));
  });

  it('CSV arbitrário nunca lança e respeita os tetos', () => {
    fc.assert(fc.property(fc.string({ maxLength: 2_000 }), (texto) => {
      const { consultas, erros } = importarCsv(texto);
      expect(Array.isArray(consultas)).toBe(true);
      expect(Array.isArray(erros)).toBe(true);
      expect(consultas.length).toBeLessThanOrEqual(20_000);
      for (const c of consultas) {
        expect(['integral', 'parcial', 'vazio']).toContain(c.retorno);
        expect(c.instante).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
      }
    }));
  });
});
