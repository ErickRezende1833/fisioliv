export class RelatorioView {
  constructor() {
    this.modalElement = document.getElementById('modalRelatorios');
    this.modal = new bootstrap.Modal(this.modalElement);
    this.nomeIdosoSpan = document.getElementById('modal-relatorio-nome-idoso');
    this.containerHistorico = document.getElementById('historico-relatorios-container');

    // Formulário de Avaliação
    this.formAvaliacao = document.getElementById('form-avaliacao');
    this.inputAvaliacaoId = document.getElementById('avaliacao-id');
    this.tituloAvaliacao = document.getElementById('titulo-form-avaliacao');
    this.btnSalvarAvaliacao = document.getElementById('btn-salvar-avaliacao');
    this.btnCancelarAvaliacao = document.getElementById('btn-cancelar-avaliacao');
    this.btnPdfAvaliacao = document.getElementById('btn-pdf-avaliacao');
    this.tabAvaliacao = document.getElementById('tab-avaliacao');

    // Formulário de Relatório
    this.formRelatorio = document.getElementById('form-relatorio');
    this.inputRelatorioId = document.getElementById('relatorio-id');
    this.tituloRelatorio = document.getElementById('titulo-form-relatorio');
    this.btnSalvarRelatorio = document.getElementById('btn-salvar-relatorio');
    this.btnCancelarRelatorio = document.getElementById('btn-cancelar-relatorio');
    this.btnPdfRelatorio = document.getElementById('btn-pdf-relatorio');
    this.tabRelatorio = document.getElementById('tab-relatorio');
  }

  abrirModal(nomeIdoso) {
    this.nomeIdosoSpan.textContent = nomeIdoso;
    this.limparFormularioAvaliacao();
    this.limparFormularioRelatorio();
    this.modal.show();
  }

  obterDadosAvaliacao() {
    return {
      tipo: 'avaliacao',
      diagnostico_clinico: document.getElementById('av-diagnostico').value.trim(),
      queixa_principal: document.getElementById('av-queixa').value.trim(),
      condicao_motora: document.getElementById('av-condicao-motora').value.trim(),
      avaliacao_funcional: document.getElementById('av-avaliacao-funcional').value.trim(),
      adm: document.getElementById('av-adm').value.trim(),
      forca_muscular: document.getElementById('av-forca-muscular').value.trim(),
      transferencias_funcionais: document.getElementById('av-transferencias').value.trim(),
      marcha: document.getElementById('av-marcha').value.trim(),
      postura: document.getElementById('av-postura').value.trim(),
      sensibilidade: document.getElementById('av-sensibilidade').value.trim(),
      avaliacao_musculoesqueletica: document.getElementById('av-avaliacao-musculoesqueletica').value.trim(),
      objetivos_fisioterapeuticos: document.getElementById('av-objetivos').value.trim()
    };
  }

  preencherAvaliacao(reg) {
    this.inputAvaliacaoId.value = reg.id;
    document.getElementById('av-diagnostico').value = reg.diagnostico_clinico || '';
    document.getElementById('av-queixa').value = reg.queixa_principal || '';
    document.getElementById('av-condicao-motora').value = reg.condicao_motora || '';
    document.getElementById('av-avaliacao-funcional').value = reg.avaliacao_funcional || '';
    document.getElementById('av-adm').value = reg.adm || '';
    document.getElementById('av-forca-muscular').value = reg.forca_muscular || '';
    document.getElementById('av-transferencias').value = reg.transferencias_funcionais || '';
    document.getElementById('av-marcha').value = reg.marcha || '';
    document.getElementById('av-postura').value = reg.postura || '';
    document.getElementById('av-sensibilidade').value = reg.sensibilidade || '';
    document.getElementById('av-avaliacao-musculoesqueletica').value = reg.avaliacao_musculoesqueletica || '';
    document.getElementById('av-objetivos').value = reg.objetivos_fisioterapeuticos || '';

    this.tituloAvaliacao.textContent = 'Editar Avaliação';
    this.btnSalvarAvaliacao.textContent = 'Salvar Alterações';
    this.btnCancelarAvaliacao.classList.remove('d-none');
    bootstrap.Tab.getOrCreateInstance(this.tabAvaliacao).show();
  }

  limparFormularioAvaliacao() {
    this.formAvaliacao.reset();
    this.inputAvaliacaoId.value = '';
    this.tituloAvaliacao.textContent = 'Nova Avaliação';
    this.btnSalvarAvaliacao.textContent = 'Salvar Avaliação';
    this.btnCancelarAvaliacao.classList.add('d-none');
  }

  obterDadosRelatorio() {
    return {
      tipo: 'relatorio',
      condutas: document.getElementById('rel-condutas').value.trim(),
      evolucao: document.getElementById('rel-evolucao').value.trim()
    };
  }

  preencherRelatorio(reg) {
    this.inputRelatorioId.value = reg.id;
    document.getElementById('rel-condutas').value = reg.condutas || '';
    document.getElementById('rel-evolucao').value = reg.evolucao || '';

    this.tituloRelatorio.textContent = 'Editar Relatório';
    this.btnSalvarRelatorio.textContent = 'Salvar Alterações';
    this.btnCancelarRelatorio.classList.remove('d-none');
    bootstrap.Tab.getOrCreateInstance(this.tabRelatorio).show();
  }

  limparFormularioRelatorio() {
    this.formRelatorio.reset();
    this.inputRelatorioId.value = '';
    this.tituloRelatorio.textContent = 'Novo Relatório';
    this.btnSalvarRelatorio.textContent = 'Salvar Relatório';
    this.btnCancelarRelatorio.classList.add('d-none');
  }

  renderizarHistorico(registros) {
    this.containerHistorico.innerHTML = '';

    if (!registros || registros.length === 0) {
      this.containerHistorico.innerHTML = '<p class="text-muted small">Nenhuma avaliação ou relatório registrado ainda.</p>';
      return;
    }

    registros.forEach(reg => {
      const dataFormatada = reg.created_at
        ? new Date(reg.created_at).toLocaleString('pt-BR')
        : '';
      const ehAvaliacao = reg.tipo === 'avaliacao';
      const badge = ehAvaliacao
        ? '<span class="badge bg-primary">Avaliação</span>'
        : '<span class="badge bg-success">Relatório</span>';

      const resumo = ehAvaliacao
        ? `<p class="mb-1 small"><strong>Diagnóstico:</strong> ${reg.diagnostico_clinico || '-'}</p>
           <p class="mb-0 small text-muted"><strong>Objetivos:</strong> ${reg.objetivos_fisioterapeuticos || '-'}</p>`
        : `<p class="mb-1 small"><strong>Condutas:</strong> ${reg.condutas || '-'}</p>
           <p class="mb-0 small text-muted"><strong>Evolução:</strong> ${reg.evolucao || '-'}</p>`;

      const card = document.createElement('div');
      card.className = 'card mb-2';
      card.innerHTML = `
        <div class="card-body py-2 px-3">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <div>${badge} <span class="small text-muted ms-2">${dataFormatada}</span></div>
            <div class="text-nowrap">
              <button class="btn btn-sm btn-outline-dark btn-pdf-registro" data-id="${reg.id}">PDF</button>
              <button class="btn btn-sm btn-outline-secondary btn-editar-registro" data-id="${reg.id}">Editar</button>
              <button class="btn btn-sm btn-outline-danger btn-remover-registro" data-id="${reg.id}">Remover</button>
            </div>
          </div>
          ${resumo}
        </div>
      `;
      this.containerHistorico.appendChild(card);
    });
  }

  gerarPDF(idoso, registro) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const margemEsquerda = 15;
    const larguraUtil = 180;
    let y = 20;

    const verificarQuebraPagina = (alturaExtra = 10) => {
      if (y + alturaExtra > 280) {
        doc.addPage();
        y = 20;
      }
    };

    const adicionarSecao = (titulo, conteudo) => {
      if (!conteudo) return;
      verificarQuebraPagina(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(titulo, margemEsquerda, y);
      y += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const linhas = doc.splitTextToSize(conteudo, larguraUtil);
      linhas.forEach(linha => {
        verificarQuebraPagina(6);
        doc.text(linha, margemEsquerda, y);
        y += 5;
      });
      y += 4;
    };

    const ehAvaliacao = registro.tipo === 'avaliacao';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(
      ehAvaliacao ? 'FisioLIV - Avaliação Fisioterapêutica' : 'FisioLIV - Relatório Fisioterapêutico',
      margemEsquerda,
      y
    );
    y += 10;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Paciente: ${idoso.nome}`, margemEsquerda, y);
    y += 5;

    if (idoso.data_nascimento) {
      const nasc = new Date(idoso.data_nascimento).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
      doc.text(`Data de Nascimento: ${nasc}`, margemEsquerda, y);
      y += 5;
    }

    if (idoso.data_admissao) {
      const adm = new Date(idoso.data_admissao).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
      doc.text(`Data de Admissão: ${adm}`, margemEsquerda, y);
      y += 5;
    }

    const dataDoc = registro.created_at
      ? new Date(registro.created_at).toLocaleDateString('pt-BR')
      : new Date().toLocaleDateString('pt-BR');
    doc.text(`Data do Documento: ${dataDoc}`, margemEsquerda, y);
    y += 6;

    doc.line(margemEsquerda, y, margemEsquerda + larguraUtil, y);
    y += 8;

    if (ehAvaliacao) {
      adicionarSecao('Diagnóstico Clínico', registro.diagnostico_clinico);
      adicionarSecao('Queixa Principal', registro.queixa_principal);
      adicionarSecao('Condição Motora', registro.condicao_motora);

      verificarQuebraPagina(12);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Avaliação Funcional', margemEsquerda, y);
      y += 7;

      if (registro.avaliacao_funcional) {
        adicionarSecao('Observações Gerais', registro.avaliacao_funcional);
      }
      adicionarSecao('Amplitude de Movimento (ADM)', registro.adm);
      adicionarSecao('Força Muscular (FM)', registro.forca_muscular);
      adicionarSecao('Transferências Funcionais', registro.transferencias_funcionais);
      adicionarSecao('Marcha', registro.marcha);
      adicionarSecao('Postura', registro.postura);
      adicionarSecao('Sensibilidade', registro.sensibilidade);
      adicionarSecao('Avaliação Musculoesquelética', registro.avaliacao_musculoesqueletica);
      adicionarSecao('Objetivos Fisioterapêuticos', registro.objetivos_fisioterapeuticos);
    } else {
      adicionarSecao('Condutas', registro.condutas);
      adicionarSecao('Evolução', registro.evolucao);
    }

    const prefixo = ehAvaliacao ? 'avaliacao' : 'relatorio';
    const nomeArquivo = `${prefixo}_${idoso.nome.toLowerCase().replace(/\s+/g, '_')}.pdf`;
    doc.save(nomeArquivo);
  }
}
