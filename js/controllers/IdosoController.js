import { IdosoModel } from '../models/IdosoModel.js';
import { IdosoView } from '../views/IdosoView.js';
import { ConfirmacaoView } from '../views/ConfirmacaoView.js';
import { SessaoController } from './SessaoController.js';
import { RelatorioController } from './RelatorioController.js';
import { SessaoModel } from '../models/SessaoModel.js';

export class IdosoController {
  constructor() {
    this.view = new IdosoView();
    this.confirmacao = new ConfirmacaoView();
    this.sessaoController = new SessaoController(this.confirmacao, () => this.carregarIdosos());
    this.relatorioController = new RelatorioController(this.confirmacao);
    this.idososCache = []; 
    this.mediasCache = {};
  }

  async inicializar() {
    this.configurarEventos();
    await this.carregarIdosos();
  }

  async carregarIdosos() {
    try {
      this.idososCache = await IdosoModel.buscarTodos();
      
      // Guarda as médias no cache
      this.mediasCache = {};
      for (const idoso of this.idososCache) {
        this.mediasCache[idoso.id] = await SessaoModel.calcularResumoUltimasSessoes(idoso.id);
      }

      this.aplicarFiltroEPrefazerLista();
    } catch (erro) {
      alert('Erro ao carregar idosos: ' + erro.message);
    }
  }

  aplicarFiltroEPrefazerLista() {
    const termo = this.view.inputPesquisa.value.toLowerCase().trim();
    
    // Filtra idosos cujo nome contenha o termo pesquisado
    const idososFiltrados = this.idososCache.filter(idoso => 
      idoso.nome.toLowerCase().includes(termo)
    );

    this.view.renderizarLista(idososFiltrados, this.mediasCache);
  }

  async carregarResumoDia(dataStr) {
    const totalEl = document.getElementById('resumo-total-atendimentos');
    const listaEl = document.getElementById('lista-resumo-dia');
    listaEl.innerHTML = '<li class="list-group-item text-muted small">Carregando...</li>';

    try {
      const sessoes = await SessaoModel.buscarPorData(dataStr);
      totalEl.textContent = sessoes.length;
      listaEl.innerHTML = '';

      if (sessoes.length === 0) {
        listaEl.innerHTML = '<li class="list-group-item text-muted small text-center">Nenhum atendimento registrado nesta data.</li>';
        return;
      }

      sessoes.forEach(sessao => {
        const horario = new Date(sessao.data_sessao).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit'
        });
        const nomeIdoso = sessao.idosos?.nome || 'Paciente não encontrado';
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center';
        li.innerHTML = `
          <span class="fw-medium">${nomeIdoso}</span>
          <span class="badge bg-light text-dark border">${horario}</span>
        `;
        listaEl.appendChild(li);
      });
    } catch (erro) {
      totalEl.textContent = '0';
      listaEl.innerHTML = `<li class="list-group-item text-danger small">Erro ao carregar resumo: ${erro.message}</li>`;
    }
  }

  configurarEventos() {
    // Evento de digitação na caixa de pesquisa
    this.view.inputPesquisa.addEventListener('input', () => {
      this.aplicarFiltroEPrefazerLista();
    });

    // Resumo de atendimentos do dia
    const btnResumoDia = document.getElementById('btn-resumo-dia');
    const inputDataResumo = document.getElementById('input-data-resumo');
    const modalResumoDia = new bootstrap.Modal(document.getElementById('modalResumoDia'));

    btnResumoDia.addEventListener('click', async () => {
      const hoje = new Date();
      const yyyy = hoje.getFullYear();
      const mm = String(hoje.getMonth() + 1).padStart(2, '0');
      const dd = String(hoje.getDate()).padStart(2, '0');
      inputDataResumo.value = `${yyyy}-${mm}-${dd}`;
      modalResumoDia.show();
      await this.carregarResumoDia(inputDataResumo.value);
    });

    inputDataResumo.addEventListener('change', async () => {
      if (inputDataResumo.value) {
        await this.carregarResumoDia(inputDataResumo.value);
      }
    });

    // Cadastro ou edição de Idoso
    this.view.form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dados = this.view.obterDadosFormulario();
      const idEmEdicao = this.view.obterIdEmEdicao();

      try {
        if (idEmEdicao) {
          await IdosoModel.atualizar(idEmEdicao, dados);
        } else {
          await IdosoModel.criar(dados);
        }
        this.view.limparFormulario();
        await this.carregarIdosos();
      } catch (erro) {
        alert('Erro ao salvar idoso: ' + erro.message);
      }
    });

    // Cancelar edição
    this.view.btnCancelar.addEventListener('click', () => {
      this.view.limparFormulario();
    });

    // Botões da tabela de Idosos: Sessões, Relatórios, Editar e Remover
    this.view.tabela.addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-sessoes, .btn-relatorios, .btn-editar-idoso, .btn-remover-idoso');
      if (!btn) return;

      const idosoId = btn.getAttribute('data-id');
      const idosoEncontrado = this.idososCache.find(i => i.id == idosoId);
      if (!idosoEncontrado) return;

      if (btn.classList.contains('btn-sessoes')) {
        this.sessaoController.abrirSessoesDoIdoso(idosoEncontrado);
      } else if (btn.classList.contains('btn-relatorios')) {
        this.relatorioController.abrirRelatoriosDoIdoso(idosoEncontrado);
      } else if (btn.classList.contains('btn-editar-idoso')) {
        this.view.preencherFormulario(idosoEncontrado);
      } else if (btn.classList.contains('btn-remover-idoso')) {
        await this.removerIdoso(idosoEncontrado);
      }
    });
  }

  async removerIdoso(idoso) {
    const totalSessoes = this.mediasCache[idoso.id]?.totalSessoes || 0;
    const aviso = totalSessoes > 0
      ? `${idoso.nome} e todas as sessões dele(a) serão apagados.`
      : `${idoso.nome} será apagado(a).`;

    const confirmou = await this.confirmacao.perguntar(aviso);
    if (!confirmou) return;

    try {
      await IdosoModel.remover(idoso.id);
      if (this.view.obterIdEmEdicao() == idoso.id) this.view.limparFormulario();
      await this.carregarIdosos();
    } catch (erro) {
      alert('Erro ao remover idoso: ' + erro.message);
    }
  }
}
