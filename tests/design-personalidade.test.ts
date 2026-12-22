import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão de personalidade (AUD-01): sala de monitoramento em papel
// pautado, fundo #f4efe6, violeta #4b2e83, coral #c73e3a, trilha de
// dias e relógio de 24 horas; nunca Armadaine, nunca a identidade do
// modelo (quadro de escala verde).
const css = readFileSync('src/index.css', 'utf8');

describe('personalidade: sala de monitoramento em papel pautado', () => {
  it('tokens violeta, coral, fundo e trilha presentes', () => {
    expect(css).toContain('--fundo: #f4efe6');
    expect(css).toContain('--quadro: #4b2e83');
    expect(css).toContain('--marcador: #c73e3a');
    expect(css).toContain('.trilha-dias');
    expect(css).toContain('.hora-preenchimento.fora');
    expect(css).toContain('.retorno-barra');
  });
  it('sem paleta Armadaine nem resíduo do modelo', () => {
    const baixo = css.toLowerCase();
    expect(baixo).not.toContain('#0a1628');
    expect(baixo).not.toContain('#00d4b8');
    expect(baixo).not.toContain('#ffb020');
    expect(baixo).not.toContain('#17452f');
    expect(baixo).not.toContain('#edf1ec');
    expect(baixo).not.toContain('#2f5d8a');
  });
});
