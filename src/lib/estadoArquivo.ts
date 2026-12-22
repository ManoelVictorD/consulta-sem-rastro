// Persistência do estado em arquivo (processo main do Electron).
// Extraído de electron/main.ts em 22/12/2026 para fechar, com teste
// automatizado de verdade, as camadas de integração IPC, migração,
// rollback e soak da matriz de testes: o main registra exatamente
// estas funções atrás do canal protegido, e o teste chama as mesmas
// funções sobre arquivo real em diretório temporário. Nenhuma
// requisição de rede: o log de consultas não sai da máquina.
import {
  closeSync, constants, copyFileSync, fstatSync, fsyncSync, openSync,
  readFileSync, renameSync, writeSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import type { Estado } from './core';
import { estadoSchema, migrarEstado } from './validate';

export const LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;

export interface EstadoIlegivel {
  consultaSemRastroEstadoIlegivel: true;
  backup: string;
}

// Backup/quarentena do estado ilegível: cópia datada ao lado do
// original, criada ANTES de qualquer sobrescrita (auditoria 17/12).
// COPYFILE_EXCL: nunca sobrescreve backup existente nem segue destino
// plantado entre a escolha do nome e a cópia (CWE-367).
export function guardarBackupIlegivel(caminho: string): string {
  const carimbo = new Date().toISOString().replace(/[:.]/g, '-');
  const destino = `${caminho}.ilegivel-${carimbo}-${randomUUID()}.bak`;
  try {
    copyFileSync(caminho, destino, constants.COPYFILE_EXCL);
    return destino;
  } catch {
    return '';
  }
}

// Leitura por descritor único: fstat e leitura sobre o MESMO fd, sem
// checagem por caminho antes de abrir (js/file-system-race) e sem ler
// arquivo acima do teto para a memória.
export function lerEstadoBruto(caminho: string): string | null {
  let fd: number;
  try {
    fd = openSync(caminho, 'r');
  } catch (erro) {
    if ((erro as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw erro;
  }
  try {
    if (fstatSync(fd).size > LIMITE_ESTADO_BYTES) {
      throw new Error('estado acima do limite de tamanho');
    }
    return readFileSync(fd, 'utf-8');
  } finally {
    closeSync(fd);
  }
}

// Escrita atômica: temporário imprevisível criado com O_EXCL 0600
// (symlink plantado não é seguido), fsync antes do rename atômico.
function escreverAtomico(caminho: string, conteudo: string): void {
  const temporario = `${caminho}.tmp-${randomUUID()}`;
  const fd = openSync(temporario, 'wx', 0o600);
  try {
    writeSync(fd, conteudo, null, 'utf-8');
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(temporario, caminho);
}

/**
 * Carrega o estado do arquivo migrando formatos legados (versão 0 ou
 * sem versão) para a versão 1. Arquivo ausente devolve null. Arquivo
 * presente mas ilegível, acima do teto ou de versão futura devolve o
 * marcador de ilegível com a quarentena datada já criada, sem apagar
 * nem sobrescrever o original.
 */
export function carregarEstadoArquivo(
  caminho: string,
): Estado | EstadoIlegivel | null {
  try {
    const bruto = lerEstadoBruto(caminho);
    if (bruto === null) return null;
    const migrado = migrarEstado(JSON.parse(bruto));
    if (migrado) return migrado;
    return {
      consultaSemRastroEstadoIlegivel: true,
      backup: guardarBackupIlegivel(caminho),
    };
  } catch {
    return {
      consultaSemRastroEstadoIlegivel: true,
      backup: guardarBackupIlegivel(caminho),
    };
  }
}

/**
 * Salva o estado validado de novo aqui (nunca se confia no renderer,
 * baseline D2): estado fora do schema ou acima do teto devolve false
 * sem tocar no arquivo. Estado atual ilegível ganha quarentena datada
 * antes da sobrescrita; estado atual legível ou legado migrável é
 * substituído pela escrita atômica.
 */
export function salvarEstadoArquivo(caminho: string, estado: unknown): boolean {
  const validado = estadoSchema.safeParse(estado);
  if (!validado.success) return false;
  const conteudo = JSON.stringify(validado.data);
  if (Buffer.byteLength(conteudo, 'utf-8') > LIMITE_ESTADO_BYTES) return false;
  try {
    const brutoAtual = lerEstadoBruto(caminho);
    if (brutoAtual !== null && !migrarEstado(JSON.parse(brutoAtual))) {
      guardarBackupIlegivel(caminho);
    }
  } catch {
    guardarBackupIlegivel(caminho);
  }
  escreverAtomico(caminho, conteudo);
  return true;
}

/**
 * Drill de rollback (camada 39 da matriz): restaura o estado a partir
 * de uma cópia de quarentena ou exportação anterior. O backup é lido
 * com o mesmo teto, migrado e revalidado antes de qualquer escrita;
 * backup inválido, ausente ou acima do teto devolve false e o estado
 * atual fica intacto. O estado atual ilegível ganha quarentena
 * datada antes de ser substituído pelo restaurado.
 */
export function restaurarBackupArquivo(caminho: string, backup: string): boolean {
  let bruto: string | null;
  try {
    bruto = lerEstadoBruto(backup);
  } catch {
    return false;
  }
  if (bruto === null) return false;
  let restaurado: Estado | null;
  try {
    restaurado = migrarEstado(JSON.parse(bruto));
  } catch {
    return false;
  }
  if (!restaurado) return false;
  return salvarEstadoArquivo(caminho, restaurado);
}
