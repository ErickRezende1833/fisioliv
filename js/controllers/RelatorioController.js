import { RelatorioModel } from '../models/RelatorioModel.js';
import { RelatorioView } from '../views/RelatorioView.js';

export class RelatorioController {
  constructor(confirmacaoView) {
    this.view = new RelatorioView();
    this.confirmacao = confirmacaoView;
    this.idosoAtual = null;
    this.registrosCache = [];
    this.configurarEventos();
  }

  async abrirRelatoriosDoIdoso(idoso) {
    this.idosoAtual = idoso;
    this.view.abrirModal(idoso.nome);
    await this.carregarRegistros();
  }

  async carregarRegistros() {
    if (!this.idosoAtual) return;
    try {
      this.registrosCache = await RelatorioModel.buscarPorIdoso(this.idosoAtual.id);
      this.view.renderizarHistorico(this.registrosCache);
    } catch (erro) {
      alert('Erro ao carregar avaliações e relatórios: ' + erro.message);
    }
  }

  configurarEventos() {
    // Salvar Avaliação
    this.view.formAvaliacao.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!this.idosoAtual) return;
      const dados = {
        ...this.view.obterDadosAvaliacao(),
        idoso_id: this.idosoAtual.id
      };
      const id = this.view.inputAvaliacaoId.value;

      try {
        if (id) {
          await RelatorioModel.atualizar(id, dados);
        } else {
          await RelatorioModel.criar(dados);
        }
        this.view.limparFormularioAvaliacao();
        await this.carregarRegistros();
      } catch (erro) {
        alert('Erro ao salvar avaliação: ' + erro.message);
      }
    });

    // Salvar Relatório
    this.view.formRelatorio.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!this.idosoAtual) return;
      const dados = {
        ...this.view.obterDadosRelatorio(),
        idoso_id: this.idosoAtual.id
      };
      const id = this.view.inputRelatorioId.value;

      try {
        if (id) {
          await RelatorioModel.atualizar(id, dados);
        } else {
          await RelatorioModel.criar(dados);
        }
        this.view.limparFormularioRelatorio();
        await this.carregarRegistros();
      } catch (erro) {
        alert('Erro ao salvar relatório: ' + erro.message);
      }
    });

    // Cancelar edição
    this.view.btnCancelarAvaliacao.addEventListener('click', () => {
      this.view.limparFormularioAvaliacao();
    });
    this.view.btnCancelarRelatorio.addEventListener('click', () => {
      this.view.limparFormularioRelatorio();
    });

    // Gerar PDF direto dos formulários
    this.view.btnPdfAvaliacao.addEventListener('click', () => {
      if (!this.idosoAtual) return;
      this.view.gerarPDF(this.idosoAtual, this.view.obterDadosAvaliacao());
    });
    this.view.btnPdfRelatorio.addEventListener('click', () => {
      if (!this.idosoAtual) return;
      this.view.gerarPDF(this.idosoAtual, this.view.obterDadosRelatorio());
    });

    // Ações no histórico (PDF, Editar, Remover)
    this.view.containerHistorico.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-pdf-registro, .btn-editar-registro, .btn-remover-registro');
      if (!btn) return;

      const id = btn.getAttribute('data-id');
      const registro = this.registrosCache.find(r => r.id == id);
      if (!registro) return;

      if (btn.classList.contains('btn-pdf-registro')) {
        this.view.gerarPDF(this.idosoAtual, registro);
      } else if (btn.classList.contains('btn-editar-registro')) {
        if (registro.tipo === 'avaliacao') {
          this.view.preencherAvaliacao(registro);
        } else {
          this.view.preencherRelatorio(registro);
        }
      } else if (btn.classList.contains('btn-remover-registro')) {
        const confirmado = await this.confirmacao.confirmar('Este registro será apagado permanentemente.');
        if (!confirmado) return;
        try {
          await RelatorioModel.remover(id);
          await this.carregarRegistros();
        } catch (erro) {
          alert('Erro ao remover registro: ' + erro.message);
        }
      }
    });
  }
}
