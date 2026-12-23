import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { estadoExemplo } from '../../lib/core';

beforeEach(() => {
  window.localStorage.clear();
});

describe('App Consulta Sem Rastro', () => {
  it('mostra título, caso fonte e exemplo sintético rotulado', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Consulta');
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    expect(screen.getByLabelText('Órgão ou empresa'))
      .toHaveValue('Órgão exemplo (dados sintéticos rotulados)');
    expect(screen.getAllByText(/530 pessoas/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/748 retornos integrais/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Trilha do período/)).toBeInTheDocument();
  });
  it('mostra veredito, credencial em desvio e checklist de resposta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText('Credenciais sob auditoria')).toBeInTheDocument());
    expect(screen.getByText(/1 credencial\(is\) com desvio/)).toBeInTheDocument();
    expect(screen.getByText(/consulta-lote-noturno · desvio grave, apurar já/)).toBeInTheDocument();
    expect(screen.getByText(/Checklist de resposta \(0\/8\)/)).toBeInTheDocument();
    expect(screen.getByText(/volume acima da linha de base/)).toBeInTheDocument();
  });
  it('trilha troca o dia em foco e detalhe troca a credencial', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /03\/08\/2026:/ }));
    expect(screen.getByText(/Dia em foco:/)).toHaveTextContent('03/08/2026');
    fireEvent.click(screen.getByRole('button', { name: 'Detalhar atendimento-balcao' }));
    expect(screen.getByText(/atendimento-balcao: dentro do padrão/)).toBeInTheDocument();
  });
  it('importa CSV do log e exporta resumo', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByText(/Log importado: 1 consultas/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exportar resumo CSV' }));
    expect(screen.getByText(/Resumo por credencial exportado em CSV/)).toBeInTheDocument();
  });
  it('CSV inválido mostra erro sem quebrar a tela', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const csv = screen.getByLabelText(/CSV \(credencial/);
    fireEvent.change(csv, { target: { value: 'lixo;sem;formato' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Credenciais sob auditoria')).toBeInTheDocument();
  });
  it('relatório de prova abre e fecha', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Relatório de prova' }));
    expect(screen.getByText(/relatório de prova de auditoria/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar relatório' }));
    expect(screen.queryByText(/relatório de prova de auditoria/)).not.toBeInTheDocument();
  });
  it('começar do zero mostra vazio e exemplo volta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Começar do zero' }));
    expect(screen.getByText(/Auditoria em branco/)).toBeInTheDocument();
    expect(screen.getByText(/Sem log para auditar/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo sintético' }));
    expect(screen.getByText(/Exemplo sintético rotulado carregado/)).toBeInTheDocument();
  });
  it('JSON inválido é recusado', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: '{"versao":9}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/JSON inválido/);
  });
  it('limiares editáveis: múltiplo, teto, expediente, sinais, fonte e datas', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const campos: Array<[RegExp, string]> = [
      [/Múltiplo de desvio/, '250'], [/Teto de consultas por dia/, '400'],
      [/Expediente começa/, '8'], [/Expediente termina/, '18'],
      [/Sinal fora do expediente/, '1500'], [/Sinal de varredura/, '6000'],
      [/Retornos integrais num dia/, '60'],
    ];
    for (const [rotulo, valor] of campos) {
      const campo = screen.getByLabelText(rotulo);
      fireEvent.change(campo, { target: { value: valor } });
      fireEvent.blur(campo);
    }
    await waitFor(() => expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveValue('250'));
    fireEvent.change(screen.getByLabelText('Fonte dos parâmetros'),
      { target: { value: 'Fonte conferida pelo DPO' } });
    expect(screen.getByLabelText('Fonte dos parâmetros')).toHaveValue('Fonte conferida pelo DPO');
    fireEvent.change(screen.getByLabelText('Atualizados em'), { target: { value: '2026-12-22' } });
    fireEvent.change(screen.getByLabelText('Validade'), { target: { value: '2027-02-28' } });
    expect(screen.getByLabelText('Validade')).toHaveValue('2027-02-28');
    fireEvent.change(screen.getByLabelText('Órgão ou empresa'), { target: { value: 'Órgão real' } });
    expect(screen.getByLabelText('Órgão ou empresa')).toHaveValue('Órgão real');
  });
  it('exportar e importar JSON válido, responsável do checklist', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Exportar JSON' }));
    expect(screen.getByText(/Estado exportado em JSON/)).toBeInTheDocument();
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: JSON.stringify(estadoExemplo()) } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    expect(screen.getByText(/Estado importado do JSON/)).toBeInTheDocument();
    const responsaveis = screen.getAllByPlaceholderText('Responsável');
    fireEvent.change(responsaveis[0], { target: { value: 'DPO' } });
    expect(screen.getAllByPlaceholderText('Responsável')[0]).toHaveValue('DPO');
  });
  it('campo inválido sugere correção sem aplicar e parâmetros vencidos avisam', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const multiplo = screen.getByLabelText(/Múltiplo de desvio/);
    fireEvent.change(multiplo, { target: { value: '99999' } });
    fireEvent.blur(multiplo);
    // WCAG 3.3.3: o texto inválido fica visível com sugestão de correção
    // conhecida e o valor anterior (300) continua valendo, sem aplicar 99999.
    expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveValue('99999');
    expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Valor inválido: informe um número inteiro de 100 a 5000, por exemplo 300\. O valor anterior continua valendo\./)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Múltiplo de desvio/), { target: { value: '250' } });
    fireEvent.blur(screen.getByLabelText(/Múltiplo de desvio/));
    await waitFor(() => expect(screen.getByLabelText(/Múltiplo de desvio/)).toHaveValue('250'));
    expect(screen.queryByText(/Valor inválido/)).not.toBeInTheDocument();
    const vencido = estadoExemplo();
    vencido.parametros.validade = '2020-01-01';
    const json = screen.getByLabelText('Estado em JSON');
    fireEvent.change(json, { target: { value: JSON.stringify(vencido) } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar JSON' }));
    await waitFor(() => expect(screen.getByText(/PARÂMETROS VENCIDOS/)).toBeInTheDocument());
  });
  it('checklist marca item e conta', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const caixas = screen.getAllByRole('checkbox');
    fireEvent.click(caixas[0]);
    expect(screen.getByText(/Checklist de resposta \(1\/8\)/)).toBeInTheDocument();
  });
});

describe('estados de UI (carregando, vazio, erro, sucesso, desabilitado)', () => {
  it('carregando: skeleton com role=status e aria-busy até o estado salvo abrir', async () => {
    let liberar: (valor: unknown) => void = () => undefined;
    window.consultaSemRastro = {
      carregarEstado: () => new Promise((resolve) => { liberar = resolve; }),
      salvarEstado: async () => true,
      infoApp: async () => ({ version: '1.0.0', platform: 'linux' }),
    };
    const { container } = render(<App />);
    expect(screen.getByRole('status', { name: 'Carregando a auditoria salva' })).toBeInTheDocument();
    expect(screen.getByText(/Carregando a auditoria salva/)).toHaveClass('carregando');
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByLabelText('Órgão ou empresa')).not.toBeInTheDocument();
    liberar(null);
    delete window.consultaSemRastro;
    await waitFor(() =>
      expect(screen.queryByRole('status', { name: 'Carregando a auditoria salva' })).not.toBeInTheDocument());
    expect(container.querySelector('main')).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument();
  });
  it('vazio: sem log nomeia o vazio e a próxima ação, exemplo preenche', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    expect(screen.queryByText(/Nenhum log importado ainda/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Começar do zero' }));
    const vazio = screen.getByText(/A auditoria fica vazia/);
    expect(vazio).toHaveClass('vazio');
    expect(vazio).toHaveTextContent(/importar o CSV do log/);
    fireEvent.click(screen.getByRole('button', { name: 'Exemplo sintético' }));
    expect(screen.queryByText(/Nenhum log importado ainda/)).not.toBeInTheDocument();
  });
  it('erro com recuperação: CSV inválido alerta e o válido limpa o erro', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const csv = screen.getByLabelText(/CSV \(credencial/);
    fireEvent.change(csv, { target: { value: 'lixo;sem;formato' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.getByRole('alert')).toHaveClass('erro');
    fireEvent.change(csv, {
      target: { value: 'credencial;data_hora;identificador;retorno\nbalcao;2026-08-03 09:14;id-1;integral' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/Log importado: 1 consultas/)).toHaveClass('sucesso');
  });
  it('sucesso: confirmação em role=status após importar', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Importar CSV' }));
    const sucesso = screen.getByText(/Log importado: 1 consultas/);
    expect(sucesso).toHaveClass('sucesso');
    expect(sucesso).toHaveAttribute('role', 'status');
  });
  it('desabilitado: importar sem entrada fica desabilitado e libera ao digitar', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('Órgão ou empresa')).toBeInTheDocument());
    const importarJson = screen.getByRole('button', { name: 'Importar JSON' });
    expect(importarJson).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Estado em JSON'), { target: { value: '{}' } });
    expect(importarJson).toBeEnabled();
    const importarCsv = screen.getByRole('button', { name: 'Importar CSV' });
    expect(importarCsv).toBeEnabled();
    fireEvent.change(screen.getByLabelText(/CSV \(credencial/), { target: { value: '   ' } });
    expect(importarCsv).toBeDisabled();
  });
});
