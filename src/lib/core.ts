// Consulta Sem Rastro: núcleo de análise puro (sem DOM, sem rede).
// Auditoria local de consultas a base cadastral: importa o log, monta
// a linha de base por credencial, aponta desvio de volume e de horário,
// separa consulta com retorno integral de consulta vazia e gera o
// relatório de prova para o DPO. Nada sai da máquina.
//
// Caso fonte (análise de mercado de 20/12/2026): o Banco Central
// comunicou em 16/12/2026 o acesso indevido a sistema do Ministério
// Público do Paraná entre 03 e 28/08/2026, com credenciais
// institucionais legítimas e consultas muito acima do padrão: dados
// cadastrais de 530 pessoas ligados a chaves Pix, no mínimo 12 mil
// identificadores consultados e 748 retornos integrais, sem senha nem
// saldo expostos (Banco Central e MPPR, 16/12/2026).
//
// Regra declarada: a linha de base de cada credencial é a mediana das
// contagens diárias dos dias ativos no log importado. Os limiares são
// padrões de triagem editáveis, não norma: desvio é sinal para
// investigar, nunca prova de abuso sozinho. O identificador deve vir
// mascarado ou com hash do sistema de origem; a ferramenta não precisa
// do dado pessoal para achar o desvio.

export const LIMITES = {
  orgao: 120, credencial: 80, identificador: 80, campo: 600,
  consultas: 20_000, credenciais: 200, checklist: 40,
  csvLinhas: 20_000, csvBytes: 2_000_000, bp: 10_000,
} as const;

export const CASO_FONTE = {
  comunicadoEm: '2026-12-16',
  inicio: '2026-08-03',
  fim: '2026-08-28',
  pessoas: 530,
  identificadoresMin: 12_000,
  retornosIntegrais: 748,
  fonte: 'Banco Central e Ministério Público do Paraná, comunicado de 16/12/2026 (análise de mercado de 20/12/2026)',
} as const;

export type Retorno = 'integral' | 'parcial' | 'vazio';

export interface Consulta {
  id: string;
  credencial: string;
  /** Instante local no formato AAAA-MM-DDTHH:MM:SS, como veio do log. */
  instante: string;
  /** Identificador mascarado ou com hash, nunca o dado pessoal inteiro. */
  identificador: string;
  retorno: Retorno;
}

export interface Parametros {
  /** Múltiplo da linha de base que marca desvio, em centésimos (300 = 3,00x). */
  multiploDesvioX100: number;
  tetoDia: number;
  horaInicioExpediente: number;
  horaFimExpediente: number;
  limiarForaHorarioBp: number;
  limiarVaziasBp: number;
  limiarIntegraisDia: number;
  fonte: string;
  atualizadoEm: string;
  validade: string;
}

export interface ItemChecklist {
  id: string; descricao: string; responsavel: string; feito: boolean;
}

export interface Estado {
  versao: 1;
  orgao: string;
  consultas: Consulta[];
  parametros: Parametros;
  checklist: ItemChecklist[];
}

function diaDe(instante: string): string {
  return instante.slice(0, 10);
}
function horaDe(instante: string): number {
  return Number(instante.slice(11, 13));
}
export function ehFimDeSemana(dia: string): boolean {
  const semana = new Date(`${dia}T00:00:00Z`).getUTCDay();
  return semana === 0 || semana === 6;
}
export function foraDoExpediente(c: Consulta, p: Parametros): boolean {
  const hora = horaDe(c.instante);
  return ehFimDeSemana(diaDe(c.instante))
    || hora < p.horaInicioExpediente || hora >= p.horaFimExpediente;
}

export function mediana(valores: number[]): number {
  if (valores.length === 0) return 0;
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  return ordenados.length % 2 === 1
    ? ordenados[meio]
    : Math.round((ordenados[meio - 1] + ordenados[meio]) / 2);
}

function fracaoBp(parte: number, total: number): number {
  return total === 0 ? 0 : Math.round((parte / total) * 10_000);
}

interface DiaCredencial {
  dia: string; total: number; integrais: number; vazias: number;
}

export type Sinal = 'desvio-volume' | 'teto-dia' | 'fora-horario'
  | 'varredura-vazias' | 'retorno-integral-alto';
export type SituacaoCredencial = 'normal' | 'atencao' | 'desvio-grave';

export interface ResultadoCredencial {
  credencial: string;
  total: number;
  integrais: number;
  parciais: number;
  vazias: number;
  integraisBp: number;
  vaziasBp: number;
  identificadoresDistintos: number;
  diasAtivos: number;
  primeiroDia: string;
  ultimoDia: string;
  porDia: DiaCredencial[];
  linhaBase: number;
  picoDia: string;
  picoTotal: number;
  razaoPicoX100: number;
  foraHorario: number;
  foraHorarioBp: number;
  maiorDiaIntegrais: number;
  sinais: Sinal[];
  pontuacao: number;
  situacao: SituacaoCredencial;
}

export interface Resultado {
  credenciais: ResultadoCredencial[];
  totalConsultas: number;
  totalIntegrais: number;
  totalParciais: number;
  totalVazias: number;
  identificadoresDistintos: number;
  primeiroDia: string;
  ultimoDia: string;
  diasNoPeriodo: number;
  credenciaisComDesvio: number;
  porDia: DiaCredencial[];
  porHora: number[];
}

export function analisarCredencial(
  credencial: string, consultas: Consulta[], p: Parametros,
): ResultadoCredencial {
  const porDiaMap = new Map<string, DiaCredencial>();
  let integrais = 0; let parciais = 0; let vazias = 0; let fora = 0;
  const identificadores = new Set<string>();
  for (const c of consultas) {
    const dia = diaDe(c.instante);
    let registro = porDiaMap.get(dia);
    if (!registro) {
      registro = { dia, total: 0, integrais: 0, vazias: 0 };
      porDiaMap.set(dia, registro);
    }
    registro.total += 1;
    if (c.retorno === 'integral') { integrais += 1; registro.integrais += 1; }
    else if (c.retorno === 'parcial') parciais += 1;
    else { vazias += 1; registro.vazias += 1; }
    if (foraDoExpediente(c, p)) fora += 1;
    identificadores.add(c.identificador);
  }
  const porDia = [...porDiaMap.values()].sort((a, b) => a.dia.localeCompare(b.dia));
  const linhaBase = mediana(porDia.map((d) => d.total));
  const pico = porDia.reduce(
    (maior, d) => (d.total > maior.total ? d : maior),
    { dia: '', total: 0, integrais: 0, vazias: 0 });
  const razaoPicoX100 = linhaBase > 0
    ? Math.round((pico.total / linhaBase) * 100)
    : pico.total * 100;
  const maiorDiaIntegrais = porDia.reduce((m, d) => Math.max(m, d.integrais), 0);
  const total = consultas.length;
  const foraBp = fracaoBp(fora, total);
  const vaziasBp = fracaoBp(vazias, total);

  const sinais: Sinal[] = [];
  let pontuacao = 0;
  if (razaoPicoX100 >= p.multiploDesvioX100 && pico.total >= 20) {
    sinais.push('desvio-volume'); pontuacao += 35;
  } else if (razaoPicoX100 >= 150 && pico.total >= 20) {
    pontuacao += 15;
  }
  if (pico.total > p.tetoDia) { sinais.push('teto-dia'); pontuacao += 20; }
  if (foraBp >= p.limiarForaHorarioBp && fora >= 10) {
    sinais.push('fora-horario'); pontuacao += 20;
  } else if (foraBp >= 1_000 && fora >= 10) {
    pontuacao += 10;
  }
  if (vaziasBp >= p.limiarVaziasBp && total >= 50) {
    sinais.push('varredura-vazias'); pontuacao += 15;
  }
  if (maiorDiaIntegrais >= p.limiarIntegraisDia) {
    sinais.push('retorno-integral-alto'); pontuacao += 10;
  }
  pontuacao = Math.min(100, pontuacao);
  const situacao: SituacaoCredencial = pontuacao >= 60
    ? 'desvio-grave' : pontuacao >= 25 ? 'atencao' : 'normal';

  return {
    credencial, total, integrais, parciais, vazias,
    integraisBp: fracaoBp(integrais, total), vaziasBp,
    identificadoresDistintos: identificadores.size,
    diasAtivos: porDia.length,
    primeiroDia: porDia[0]?.dia ?? '', ultimoDia: porDia[porDia.length - 1]?.dia ?? '',
    porDia, linhaBase, picoDia: pico.dia, picoTotal: pico.total,
    razaoPicoX100, foraHorario: fora, foraHorarioBp: foraBp,
    maiorDiaIntegrais, sinais, pontuacao, situacao,
  };
}

export function analisar(estado: Estado): Resultado {
  const p = estado.parametros;
  const porCredencial = new Map<string, Consulta[]>();
  const porDiaMap = new Map<string, DiaCredencial>();
  const porHora = Array.from({ length: 24 }, () => 0);
  const identificadores = new Set<string>();
  let integrais = 0; let parciais = 0; let vazias = 0;
  for (const c of estado.consultas) {
    const lista = porCredencial.get(c.credencial) ?? [];
    lista.push(c);
    porCredencial.set(c.credencial, lista);
    const dia = diaDe(c.instante);
    let registro = porDiaMap.get(dia);
    if (!registro) {
      registro = { dia, total: 0, integrais: 0, vazias: 0 };
      porDiaMap.set(dia, registro);
    }
    registro.total += 1;
    if (c.retorno === 'integral') { integrais += 1; registro.integrais += 1; }
    else if (c.retorno === 'parcial') parciais += 1;
    else { vazias += 1; registro.vazias += 1; }
    porHora[horaDe(c.instante)] += 1;
    identificadores.add(c.identificador);
  }
  const credenciais = [...porCredencial.entries()]
    .map(([nome, lista]) => analisarCredencial(nome, lista, p))
    .sort((a, b) => b.pontuacao - a.pontuacao || b.total - a.total);
  const porDia = [...porDiaMap.values()].sort((a, b) => a.dia.localeCompare(b.dia));
  const primeiroDia = porDia[0]?.dia ?? '';
  const ultimoDia = porDia[porDia.length - 1]?.dia ?? '';
  const diasNoPeriodo = primeiroDia && ultimoDia
    ? Math.round((Date.parse(`${ultimoDia}T00:00:00Z`)
      - Date.parse(`${primeiroDia}T00:00:00Z`)) / 86_400_000) + 1
    : 0;
  return {
    credenciais,
    totalConsultas: estado.consultas.length,
    totalIntegrais: integrais, totalParciais: parciais, totalVazias: vazias,
    identificadoresDistintos: identificadores.size,
    primeiroDia, ultimoDia, diasNoPeriodo,
    credenciaisComDesvio: credenciais.filter((c) => c.situacao !== 'normal').length,
    porDia, porHora,
  };
}

export interface Cenario {
  nome: string; descricao: string; credenciaisSinalizadas: number;
}
export function cenarios(estado: Estado): Cenario[] {
  const p = estado.parametros;
  const contar = (parametros: Parametros) => analisar({ ...estado, parametros })
    .credenciais.filter((c) => c.situacao !== 'normal').length;
  return [
    { nome: 'Limiares atuais',
      descricao: `Desvio a partir de ${formatarX100(p.multiploDesvioX100)} a linha de base, teto de ${p.tetoDia} consultas por dia`,
      credenciaisSinalizadas: contar(p) },
    { nome: 'Triagem sensível',
      descricao: 'Desvio a partir de 2,00x a linha de base: pega mais cedo, com mais falso positivo para revisar',
      credenciaisSinalizadas: contar({ ...p, multiploDesvioX100: 200 }) },
    { nome: 'Triagem conservadora',
      descricao: 'Desvio só a partir de 5,00x a linha de base e teto dobrado: menos ruído, detecção mais tardia',
      credenciaisSinalizadas: contar({
        ...p, multiploDesvioX100: 500, tetoDia: p.tetoDia * 2 }) },
  ];
}

export function parametrosVencidos(p: Parametros, hojeIso: string): boolean {
  return p.validade < hojeIso;
}

export function checklistPadrao(): ItemChecklist[] {
  const itens = [
    'Log bruto preservado sem edição, com hash e período registrados, antes de qualquer limpeza ou rotação',
    'Credencial com desvio suspensa ou com escopo reduzido até a apuração, sem apagar o histórico dela',
    'Responsável pela credencial e finalidade declarada das consultas conferidos com a área dona',
    'Identificadores com retorno integral listados para dimensionar titulares afetados, sem expor o dado no relatório',
    'Avaliação do DPO sobre comunicação à ANPD e aos titulares registrada, com prazo conferido no regulamento vigente',
    'Linha de base e limiares revisados: desvio repetido vira alerta automático no sistema de origem',
    'Acesso de fim de semana e fora do expediente justificado ou bloqueado por política',
    'Relatório de prova arquivado com período, método, limiares e responsáveis pela apuração',
  ];
  return itens.map((descricao, i) => ({ id: `item-${i + 1}`, descricao, responsavel: '', feito: false }));
}

export function parametrosPadrao(): Parametros {
  return {
    multiploDesvioX100: 300,
    tetoDia: 300,
    horaInicioExpediente: 7,
    horaFimExpediente: 19,
    limiarForaHorarioBp: 2_000,
    limiarVaziasBp: 5_000,
    limiarIntegraisDia: 40,
    fonte: `Caso fonte: acesso indevido com credenciais institucionais legítimas entre 03 e 28/08/2026, 530 pessoas, no mínimo 12 mil identificadores e 748 retornos integrais (${CASO_FONTE.fonte}). Limiares são padrões de triagem declarados e editáveis, não norma: calibre pela linha de base real de cada credencial`,
    atualizadoEm: '2026-12-22',
    validade: '2027-02-28',
  };
}

function gerador(semente: number): () => number {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function instante(dia: string, hora: number, minuto: number, segundo: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dia}T${pad(hora)}:${pad(minuto)}:${pad(segundo)}`;
}

export function estadoExemplo(): Estado {
  const aleatorio = gerador(20_261_222);
  const consultas: Consulta[] = [];
  let sequencia = 0;
  const registrar = (
    credencial: string, dia: string, horaMin: number, horaMax: number,
    quantidade: number, pesos: [number, number],
  ) => {
    for (let i = 0; i < quantidade; i += 1) {
      sequencia += 1;
      const hora = horaMin + Math.floor(aleatorio() * (horaMax - horaMin + 1));
      const sorteio = aleatorio();
      const retorno: Retorno = sorteio < pesos[0]
        ? 'integral' : sorteio < pesos[0] + pesos[1] ? 'parcial' : 'vazio';
      consultas.push({
        id: `ex-${sequencia}`,
        credencial,
        instante: instante(dia, hora,
          Math.floor(aleatorio() * 60), Math.floor(aleatorio() * 60)),
        identificador: `id-sintetico-${String(100_000 + Math.floor(aleatorio() * 899_999))}`,
        retorno,
      });
    }
  };
  // Período sintético de 03 a 28/08/2026, espelhando a janela do caso
  // fonte só como formato: nenhum dado é real.
  for (let diaNumero = 3; diaNumero <= 28; diaNumero += 1) {
    const dia = `2026-08-${String(diaNumero).padStart(2, '0')}`;
    const fimDeSemana = ehFimDeSemana(dia);
    if (!fimDeSemana) {
      registrar('atendimento-balcao', dia, 8, 17,
        18 + Math.floor(aleatorio() * 9), [0.7, 0.2]);
      if (diaNumero % 3 === 0) {
        registrar('auditoria-interna', dia, 9, 16,
          34 + Math.floor(aleatorio() * 12), [0.85, 0.1]);
      }
      if (diaNumero <= 18) {
        registrar('consulta-lote-noturno', dia, 9, 17,
          10 + Math.floor(aleatorio() * 7), [0.6, 0.25]);
      }
    }
    if (diaNumero >= 19 && diaNumero <= 21) {
      registrar('consulta-lote-noturno', dia, 0, 5, 150, [0.18, 0.12]);
      registrar('consulta-lote-noturno', dia, 20, 23, 110, [0.18, 0.12]);
    }
    if (diaNumero === 22 || diaNumero === 23) {
      registrar('consulta-lote-noturno', dia, 1, 6, 170, [0.15, 0.1]);
    }
  }
  consultas.sort((a, b) => a.instante.localeCompare(b.instante));
  return {
    versao: 1,
    orgao: 'Órgão exemplo (dados sintéticos rotulados)',
    consultas,
    parametros: parametrosPadrao(),
    checklist: checklistPadrao(),
  };
}

export function estadoVazio(): Estado {
  return {
    versao: 1, orgao: '', consultas: [],
    parametros: parametrosPadrao(), checklist: checklistPadrao(),
  };
}

const RETORNOS: Record<string, Retorno> = {
  integral: 'integral', completo: 'integral', completa: 'integral',
  parcial: 'parcial',
  vazio: 'vazio', vazia: 'vazio', 'sem-retorno': 'vazio', nenhum: 'vazio',
};

function instanteValido(texto: string): string | null {
  const normalizado = texto.trim().replace(' ', 'T');
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(normalizado);
  if (!m) return null;
  const [, ano, mes, dia, hora, minuto, segundo] = m;
  const data = new Date(Date.UTC(
    Number(ano), Number(mes) - 1, Number(dia),
    Number(hora), Number(minuto), Number(segundo ?? '0')));
  if (data.getUTCFullYear() !== Number(ano)
    || data.getUTCMonth() !== Number(mes) - 1
    || data.getUTCDate() !== Number(dia)
    || data.getUTCHours() !== Number(hora)
    || data.getUTCMinutes() !== Number(minuto)) return null;
  return `${ano}-${mes}-${dia}T${hora}:${minuto}:${segundo ?? '00'}`;
}

export function importarCsv(
  texto: string,
): { consultas: Consulta[]; erros: string[] } {
  const erros: string[] = [];
  if (texto.length > LIMITES.csvBytes) {
    return { consultas: [], erros: ['CSV acima do limite de tamanho aceito.'] };
  }
  const consultas: Consulta[] = [];
  const credenciais = new Set<string>();
  const vistas = new Set<string>();
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let processadas = 0;
  for (const [i, linha] of linhas.entries()) {
    if (i === 0 && /^credencial\b/i.test(linha)) continue;
    processadas += 1;
    if (processadas > LIMITES.csvLinhas) {
      erros.push('Limite de linhas do CSV atingido.'); break;
    }
    const partes = linha.split(';').map((parte) => parte.trim());
    if (partes.length !== 4) {
      erros.push(`Linha ${i + 1}: formato esperado credencial;data_hora;identificador;retorno.`);
      continue;
    }
    const [credencial, dataHora, identificador, retornoTexto] = partes;
    const instanteNormalizado = instanteValido(dataHora);
    const retorno = RETORNOS[retornoTexto.toLowerCase()];
    if (!credencial || credencial.length > LIMITES.credencial
      || !identificador || identificador.length > LIMITES.identificador
      || !instanteNormalizado || !retorno) {
      erros.push(`Linha ${i + 1}: credencial, data_hora (AAAA-MM-DD HH:MM), identificador mascarado ou retorno (integral, parcial, vazio) inválido.`);
      continue;
    }
    if (!credenciais.has(credencial)) {
      if (credenciais.size >= LIMITES.credenciais) {
        erros.push(`Linha ${i + 1}: limite de ${LIMITES.credenciais} credenciais atingido.`);
        continue;
      }
      credenciais.add(credencial);
    }
    const chave = `${credencial}|${instanteNormalizado}|${identificador}|${retorno}`;
    if (vistas.has(chave)) {
      erros.push(`Linha ${i + 1}: consulta repetida no log, ignorada para não inflar o volume.`);
      continue;
    }
    vistas.add(chave);
    consultas.push({
      id: `csv-${consultas.length + 1}`,
      credencial, instante: instanteNormalizado, identificador, retorno,
    });
  }
  consultas.sort((a, b) => a.instante.localeCompare(b.instante));
  return { consultas, erros };
}

// Campo de texto no CSV exportado: separador e quebra de linha viram
// espaço e início com sinal de fórmula (=, +, -, @, tabulação) ganha
// apóstrofo, para a planilha de quem abre o relatório nunca executar
// texto vindo do log importado (injeção de fórmula, pentest 22/12).
function campoCsvTexto(valor: string): string {
  const limpo = valor.replace(/[;\r\n]+/g, ' ');
  return /^[=+\-@\t]/.test(limpo) ? `'${limpo}` : limpo;
}

export function exportarCsv(estado: Estado): string {
  const r = analisar(estado);
  const linhas = ['credencial;total;integrais;parciais;vazias;'
    + 'identificadores_distintos;linha_base_dia;pico_dia;pico_total;'
    + 'razao_pico;fora_expediente;pontuacao;situacao;sinais'];
  for (const c of r.credenciais) {
    linhas.push([
      campoCsvTexto(c.credencial), String(c.total), String(c.integrais),
      String(c.parciais), String(c.vazias), String(c.identificadoresDistintos),
      String(c.linhaBase), c.picoDia, String(c.picoTotal),
      formatarX100(c.razaoPicoX100), String(c.foraHorario),
      String(c.pontuacao), c.situacao,
      c.sinais.map((s) => rotuloSinal(s)).join(' + '),
    ].join(';'));
  }
  return linhas.join('\n');
}

export function formatarNumero(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
export function formatarBp(bp: number): string {
  return `${(bp / 100).toFixed(2).replace('.', ',')}%`;
}
export function formatarX100(x100: number): string {
  return `${(x100 / 100).toFixed(2).replace('.', ',')}x`;
}
export function formatarDia(dia: string): string {
  if (!dia) return '(sem data)';
  const [ano, mes, diaMes] = dia.split('-');
  return `${diaMes}/${mes}/${ano}`;
}

const ROTULO_SITUACAO: Record<SituacaoCredencial, string> = {
  normal: 'dentro do padrão',
  atencao: 'atenção, revisar',
  'desvio-grave': 'desvio grave, apurar já',
};
export function rotuloSituacao(s: SituacaoCredencial): string {
  return ROTULO_SITUACAO[s];
}

const ROTULO_SINAL: Record<Sinal, string> = {
  'desvio-volume': 'volume acima da linha de base',
  'teto-dia': 'teto diário estourado',
  'fora-horario': 'consultas fora do expediente',
  'varredura-vazias': 'maioria vazia, padrão de varredura',
  'retorno-integral-alto': 'muitos retornos integrais num dia',
};
export function rotuloSinal(s: Sinal): string {
  return ROTULO_SINAL[s];
}

export function relatorioTexto(estado: Estado, r: Resultado): string {
  const p = estado.parametros;
  const feitos = estado.checklist.filter((i) => i.feito).length;
  const linhas = [
    'CONSULTA SEM RASTRO: relatório de prova de auditoria de consultas (exige conferência do DPO)',
    `Órgão ou empresa: ${estado.orgao || '(sem nome)'} · período do log ${formatarDia(r.primeiroDia)} a ${formatarDia(r.ultimoDia)} (${r.diasNoPeriodo} dias) · ${formatarNumero(r.totalConsultas)} consultas · ${r.credenciais.length} credencial(is) · ${r.credenciaisComDesvio} com desvio`,
    `Retornos separados: ${formatarNumero(r.totalIntegrais)} integrais (dado cadastral entregue), ${formatarNumero(r.totalParciais)} parciais e ${formatarNumero(r.totalVazias)} vazios (identificador sem retorno, padrão de varredura). Identificadores distintos consultados: ${formatarNumero(r.identificadoresDistintos)}.`,
    `Método declarado: linha de base de cada credencial é a mediana das contagens diárias dos dias ativos; desvio de volume a partir de ${formatarX100(p.multiploDesvioX100)} a linha de base; teto de ${p.tetoDia} consultas por dia; expediente das ${p.horaInicioExpediente}h às ${p.horaFimExpediente}h em dia útil; sinal fora do expediente a partir de ${formatarBp(p.limiarForaHorarioBp)} das consultas; varredura a partir de ${formatarBp(p.limiarVaziasBp)} de vazias; retorno integral alto a partir de ${p.limiarIntegraisDia} num dia.`,
    `Parâmetros: ${p.fonte} · atualizados em ${p.atualizadoEm} · validade ${p.validade}`,
  ];
  for (const c of r.credenciais) {
    const sinais = c.sinais.length === 0
      ? 'sem sinal de desvio'
      : c.sinais.map((s) => rotuloSinal(s)).join('; ');
    linhas.push(
      `- ${c.credencial}: ${rotuloSituacao(c.situacao)} (pontuação ${c.pontuacao}/100) · ${formatarNumero(c.total)} consultas em ${c.diasAtivos} dia(s) ativo(s), linha de base de ${c.linhaBase}/dia, pico de ${formatarNumero(c.picoTotal)} em ${formatarDia(c.picoDia)} (${formatarX100(c.razaoPicoX100)} a linha de base) · ${formatarNumero(c.integrais)} integrais, ${formatarNumero(c.vazias)} vazias (${formatarBp(c.vaziasBp)}) · ${formatarNumero(c.foraHorario)} fora do expediente (${formatarBp(c.foraHorarioBp)}) · ${formatarNumero(c.identificadoresDistintos)} identificadores distintos · sinais: ${sinais}.`,
    );
  }
  linhas.push(`Checklist de resposta: ${feitos}/${estado.checklist.length} itens marcados.`);
  for (const item of estado.checklist) {
    linhas.push(`  [${item.feito ? 'x' : ' '}] ${item.descricao}${item.responsavel ? ` (responsável: ${item.responsavel})` : ''}`);
  }
  linhas.push('Nada foi transmitido: esta auditoria é local. Desvio é sinal para investigar com a área dona da credencial, não prova de abuso sozinho; preserve o log bruto e registre a decisão do DPO.');
  return linhas.join('\n');
}
