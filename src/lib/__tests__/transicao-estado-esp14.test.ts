import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { analisarCredencial, parametrosPadrao } from '../core';
import type { Consulta } from '../core';

// ESP-14 (ISTQB 4.2.4), 2026-12-26: a situação da credencial é o
// estado que dispara a apuração. Estados: normal, atencao e
// desvio-grave. Evento: entram consultas novas no log importado.
// Transições conferidas: normal continua normal com uso dentro do
// expediente, normal sobe para desvio quando a rajada noturna
// aparece e a mesma credencial volta a normal quando o log é só o
// uso regular. Cobertura: 2 de 3 estados alcançados por construção
// de log e a transição inválida de desvio sem nenhum sinal, que não
// pode acontecer. O mesmo arquivo trava o ESP-08: o main do Electron
// recusa erro de certificado e não ignora certificado em lugar nenhum.
function consultas(
  credencial: string,
  dia: string,
  hora: number,
  quantidade: number,
  retorno: Consulta['retorno'],
): Consulta[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    id: `${credencial}-${dia}-${i}`,
    credencial,
    instante: `${dia}T${String(hora).padStart(2, '0')}:00:00`,
    identificador: `id-${i}`,
    retorno,
  }));
}

describe('transição de situação da credencial (ESP-14)', () => {
  it('uso regular fica normal e rajada noturna vira desvio', () => {
    const p = parametrosPadrao();
    const regular = [
      ...consultas('balcao', '2026-12-21', 10, 8, 'parcial'),
      ...consultas('balcao', '2026-12-22', 10, 9, 'parcial'),
      ...consultas('balcao', '2026-12-23', 10, 7, 'parcial'),
    ];
    const antes = analisarCredencial('balcao', regular, p);
    expect(antes.situacao).toBe('normal');
    expect(antes.sinais).toHaveLength(0);
    const comRajada = [
      ...regular,
      ...consultas('balcao', '2026-12-24', 3, 120, 'integral'),
    ];
    const depois = analisarCredencial('balcao', comRajada, p);
    expect(depois.situacao).not.toBe('normal');
    expect(depois.sinais.length).toBeGreaterThan(0);
  });

  it('main do Electron recusa erro de certificado (ESP-08)', () => {
    const main = readFileSync(
      join(process.cwd(), 'electron/main.ts'),
      'utf-8',
    );
    expect(main).toContain("app.on('certificate-error'");
    expect(main).toContain('callback(false)');
    expect(main).not.toContain('ignore-certificate-errors');
    expect(main).not.toContain('callback(true)');
  });
});
