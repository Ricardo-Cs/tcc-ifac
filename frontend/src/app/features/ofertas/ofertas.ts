import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayers, lucidePencil, lucidePlus, lucideTrash2, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { AcademicoApi } from '../../core/api/academico-api';
import { HorariosApi } from '../../core/api/horarios-api';
import { mensagemErro } from '../../core/api/erro-http';
import {
  CriarOferta,
  Curso,
  Disciplina,
  HorarioTurno,
  Oferta,
  Professor,
  RegimeOferta,
  Sala,
  Turma,
} from '../../core/models/academico.models';
import { rotuloTipoSala, salasElegiveis } from '../../core/salas';
import { PeriodoState } from '../../core/state/periodo-state';
import { ToastService } from '../../core/toast';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog';
import { FormDialogComponent } from '../../shared/form-dialog/form-dialog';
import { ColunaListagem, FiltroListagem, ListagemComponent } from '../../shared/listagem/listagem';
import { ListagemLinhaDirective } from '../../shared/listagem/listagem-linha';
import { OpcaoBusca, SelectBuscaComponent } from '../../shared/select-busca/select-busca';
import {
  SugestaoAulasSemana,
  minutosPorAulaDoTurno,
  regimeDaModalidade,
  sugerirAulasSemana,
} from './carga';

const REGIMES = [
  { valor: 'SEMESTRAL', rotulo: 'Semestral' },
  { valor: 'ANUAL', rotulo: 'Anual' },
] as const;

const SEPARADORES = /^[\s\u2014\u2013\-\u00b7:]+/;

const restoAposPrefixo = (texto: string, prefixo: string): string => {
  const valor = texto.trim();
  const alvo = prefixo.trim();
  if (!alvo || !valor.toLocaleLowerCase().startsWith(alvo.toLocaleLowerCase())) return valor;
  const resto = valor.slice(alvo.length);
  if (resto && !SEPARADORES.test(resto)) return valor;
  return resto.replace(SEPARADORES, '');
};

const juntar = (...partes: string[]): string => partes.filter((p) => p).join(' \u00b7 ');

const rotuloDoCurso = (turma: Turma): string => {
  const sigla = turma.cursoSigla.trim();
  const curso = turma.cursoNome.trim();
  return curso && curso.toLocaleLowerCase() !== sigla.toLocaleLowerCase()
    ? `${sigla} \u2014 ${curso}`
    : sigla;
};

const rotuloDaTurma = (turma: Turma): string =>
  restoAposPrefixo(turma.nome, turma.cursoSigla) || turma.nome;

const rotuloDaDisciplina = (disciplina: Disciplina): string => {
  const codigo = disciplina.codigo.trim();
  const nome = restoAposPrefixo(disciplina.nome, codigo);
  return nome && nome.toLocaleLowerCase() !== codigo.toLocaleLowerCase()
    ? `${codigo} \u2014 ${nome}`
    : codigo;
};

interface RascunhoVinculo {
  professorId: string;
  proporcaoCarga: number | null;
}

interface RascunhoOferta {
  cursoId: string;
  turmaId: string;
  disciplinaId: string;
  aulasSemana: number | null;
  salaIds: string[];
  observacoes: string;
  professores: RascunhoVinculo[];
}

const vinculoVazio = (): RascunhoVinculo => ({
  professorId: '',
  proporcaoCarga: null,
});

const rascunhoVazio = (): RascunhoOferta => ({
  cursoId: '',
  turmaId: '',
  disciplinaId: '',
  aulasSemana: null,
  salaIds: [],
  observacoes: '',
  professores: [vinculoVazio()],
});

@Component({
  selector: 'app-ofertas',
  imports: [
    FormsModule,
    NgIcon,
    HlmButton,
    HlmInput,
    FormDialogComponent,
    ConfirmDialogComponent,
    ListagemComponent,
    ListagemLinhaDirective,
    SelectBuscaComponent,
    ...HlmSelectImports,
  ],
  providers: [provideIcons({ lucideLayers, lucidePencil, lucideTrash2, lucidePlus, lucideX })],
  templateUrl: './ofertas.html',
})
export class OfertasComponent {
  private readonly api = inject(AcademicoApi);
  private readonly horariosApi = inject(HorariosApi);
  private readonly toast = inject(ToastService);
  readonly periodoState = inject(PeriodoState);

  readonly ofertas = signal<Oferta[]>([]);
  readonly turmas = signal<Turma[]>([]);
  readonly disciplinas = signal<Disciplina[]>([]);
  readonly professores = signal<Professor[]>([]);
  readonly salas = signal<Sala[]>([]);
  readonly cursos = signal<Curso[]>([]);
  readonly horarios = signal<HorarioTurno[]>([]);
  readonly salvando = signal(false);

  readonly editavel = this.periodoState.editavel;

  readonly colunas: ColunaListagem[] = [
    { rotulo: 'Turma', largura: 'w-64' },
    { rotulo: 'Disciplina' },
    { rotulo: 'Regime', largura: 'w-32' },
    { rotulo: 'Aulas/sem', largura: 'w-28' },
    { rotulo: 'Salas', largura: 'w-40' },
    { rotulo: 'Professores' },
    { rotulo: 'Ações', alinhamento: 'fim', largura: 'w-24' },
  ];

  readonly filtros: FiltroListagem<Oferta>[] = [
    { chave: 'curso', rotulo: 'Curso', valor: (o) => o.cursoNome, busca: true },
    {
      chave: 'regime',
      rotulo: 'Regime',
      valor: (o) => this.rotuloRegime(o.regime),
    },
  ];

  readonly textoBusca = (o: Oferta): string =>
    `${o.cursoSigla} ${o.cursoNome} ${o.turmaNome} ${o.disciplinaCodigo} ${o.disciplinaNome} ${o.salas
      .map((s) => s.salaNome)
      .join(' ')}`;

  constructor() {
    this.carregarAuxiliares();
    effect(() => {
      const periodo = this.periodoState.selecionado();
      if (periodo) {
        this.carregarOfertas(periodo.id);
      } else {
        this.ofertas.set([]);
      }
    });
  }

  private carregarOfertas(periodoLetivoId: string): void {
    this.api.listarOfertas(periodoLetivoId).subscribe({
      next: (ofertas) => this.ofertas.set(ofertas),
      error: (err) =>
        this.toast.erro('Falha ao carregar ofertas', mensagemErro(err, 'Tente novamente.')),
    });
  }

  private carregarAuxiliares(): void {
    this.api.listarTurmas().subscribe({
      next: (t) => this.turmas.set(t),
      error: () => this.turmas.set([]),
    });
    this.api.listarDisciplinas().subscribe({
      next: (d) => this.disciplinas.set(d),
      error: () => this.disciplinas.set([]),
    });
    this.api.listarProfessores().subscribe({
      next: (p) => this.professores.set(p),
      error: () => this.professores.set([]),
    });
    this.api.listarSalas().subscribe({
      next: (s) => this.salas.set(s),
      error: () => this.salas.set([]),
    });
    this.api.listarCursos().subscribe({
      next: (c) => this.cursos.set(c),
      error: () => this.cursos.set([]),
    });
    this.horariosApi.listar().subscribe({
      next: (h) => this.horarios.set(h),
      error: () => this.horarios.set([]),
    });
  }

  readonly rotuloRegime = (valor: string): string =>
    REGIMES.find((r) => r.valor === valor)?.rotulo ?? valor;

  readonly opcoesCurso = computed<OpcaoBusca[]>(() => {
    const porCurso = new Map<string, Turma>();
    for (const t of this.turmas()) if (!porCurso.has(t.cursoId)) porCurso.set(t.cursoId, t);
    return [...porCurso.values()]
      .map((t) => ({ valor: t.cursoId, rotulo: rotuloDoCurso(t) }))
      .sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt-BR'));
  });

  readonly opcoesTurma = computed<OpcaoBusca[]>(() => {
    const cursoId = this.rascunho().cursoId;
    return this.turmas()
      .filter((t) => t.cursoId === cursoId)
      .map((t) => ({ valor: t.id, rotulo: rotuloDaTurma(t) }));
  });

  readonly opcoesProfessor = computed<OpcaoBusca[]>(() =>
    this.professores().map((p) => ({
      valor: p.id,
      rotulo: p.nome,
      detalhe: p.identificador,
    })),
  );

  nomeDoCursoNaLinha(o: Oferta): string {
    return o.cursoNome || o.cursoSigla;
  }

  siglaETurmaNaLinha(o: Oferta): string {
    return juntar(o.cursoSigla, restoAposPrefixo(o.turmaNome, o.cursoSigla));
  }

  herdada(o: Oferta): boolean {
    return o.periodoLetivoId !== this.periodoState.selecionado()?.id;
  }

  resumoSalas(o: Oferta): string {
    if (o.salas.length === 0) return '—';
    return o.salas.map((s) => s.salaNome).join(', ');
  }

  resumoProfessores(o: Oferta): string {
    if (o.professores.length === 0) return '—';
    if (o.professores.length === 1) return o.professores[0].professorNome;
    return o.professores.map((p) => `${p.professorNome} (${p.proporcaoCarga}%)`).join(', ');
  }

  readonly editando = signal<Oferta | null>(null);
  readonly dialogAberto = signal(false);
  readonly rascunho = signal<RascunhoOferta>(rascunhoVazio());
  readonly erroForm = signal<string | null>(null);

  readonly aulasSemanaEditado = signal(false);

  readonly removendo = signal<Oferta | null>(null);

  readonly tituloDialog = computed(() => (this.editando() ? 'Editar oferta' : 'Nova oferta'));

  readonly codocencia = computed(() => this.rascunho().professores.length > 1);

  readonly somaProporcoes = computed(() =>
    this.rascunho().professores.reduce((s, p) => s + (p.proporcaoCarga ?? 0), 0),
  );

  readonly turmaEscolhida = computed<Turma | null>(
    () => this.turmas().find((t) => t.id === this.rascunho().turmaId) ?? null,
  );

  readonly disciplinasDoCurso = computed<Disciplina[]>(() => {
    const turma = this.turmaEscolhida();
    if (!turma) return [];
    return this.disciplinas().filter((d) => d.cursoId === turma.cursoId);
  });

  readonly opcoesDisciplina = computed<OpcaoBusca[]>(() =>
    this.disciplinasDoCurso().map((d) => ({
      valor: d.id,
      rotulo: rotuloDaDisciplina(d),
      detalhe: `${d.cargaHoraria}h`,
    })),
  );

  readonly regimeEscolhido = computed<RegimeOferta | null>(() => {
    const turma = this.turmaEscolhida();
    return turma ? regimeDaModalidade(turma.cursoModalidade) : null;
  });

  readonly disciplinaEscolhida = computed<Disciplina | null>(
    () => this.disciplinas().find((d) => d.id === this.rascunho().disciplinaId) ?? null,
  );

  readonly cargaHorariaEscolhida = computed<number | null>(
    () => this.disciplinaEscolhida()?.cargaHoraria ?? null,
  );

  readonly tipoSalaExigido = computed(() => this.disciplinaEscolhida()?.tipoSalaRequerido ?? null);

  readonly rotuloTipoSala = rotuloTipoSala;

  readonly opcoesSalaPorLinha = computed<OpcaoBusca[][]>(() => {
    const escolhidas = this.rascunho().salaIds;
    return escolhidas.map((atual) =>
      salasElegiveis(this.salas(), this.tipoSalaExigido(), atual || null)
        .filter((s) => s.id === atual || !escolhidas.includes(s.id))
        .map((s) => ({
          valor: s.id,
          rotulo: s.nome,
          detalhe: [rotuloTipoSala(s.tipo), s.capacidade ? `${s.capacidade} lugares` : '']
            .filter(Boolean)
            .join(' \u00b7 '),
        })),
    );
  });

  readonly podeAdicionarSala = computed(() => {
    const escolhidas = this.rascunho().salaIds;
    if (escolhidas.some((id) => !id)) return false;
    return salasElegiveis(this.salas(), this.tipoSalaExigido()).some(
      (s) => !escolhidas.includes(s.id),
    );
  });

  adicionarSala(): void {
    this.rascunho.update((r) => ({ ...r, salaIds: [...r.salaIds, ''] }));
  }

  removerSala(indice: number): void {
    this.rascunho.update((r) => ({
      ...r,
      salaIds: r.salaIds.filter((_, i) => i !== indice),
    }));
  }

  atualizarSala(indice: number, salaId: string): void {
    this.rascunho.update((r) => ({
      ...r,
      salaIds: r.salaIds.map((id, i) => (i === indice ? salaId : id)),
    }));
  }

  private minutosPorAulaDa(turma: Turma | null | undefined): number | null {
    const turno = this.cursos().find((c) => c.id === turma?.cursoId)?.turnoPadrao;
    return minutosPorAulaDoTurno(this.horarios(), turno);
  }

  readonly sugestao = computed<SugestaoAulasSemana | null>(() =>
    sugerirAulasSemana(
      this.cargaHorariaEscolhida(),
      this.regimeEscolhido() ?? '',
      this.minutosPorAulaDa(this.turmaEscolhida()),
    ),
  );

  readonly divergeDaSugestao = computed(() => {
    const sugestao = this.sugestao();
    const atual = this.rascunho().aulasSemana;
    return sugestao !== null && atual !== null && atual !== sugestao.aulasSemana;
  });

  numero(valor: number): string {
    return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  }

  usarSugestao(): void {
    const sugestao = this.sugestao();
    if (!sugestao) return;
    this.aulasSemanaEditado.set(false);
    this.rascunho.update((r) => ({ ...r, aulasSemana: sugestao.aulasSemana }));
  }

  atualizar<K extends keyof RascunhoOferta>(campo: K, valor: RascunhoOferta[K]): void {
    if (campo === 'aulasSemana') this.aulasSemanaEditado.set(valor != null);

    this.rascunho.update((r) => {
      const proximo = { ...r, [campo]: valor };

      if (campo === 'cursoId') {
        const turma = this.turmas().find((t) => t.id === proximo.turmaId);
        if (turma && turma.cursoId !== proximo.cursoId) {
          proximo.turmaId = '';
        }
      }

      if (campo === 'cursoId' || campo === 'turmaId') {
        const curso = this.turmas().find((t) => t.id === proximo.turmaId)?.cursoId;
        const disciplina = this.disciplinas().find((d) => d.id === proximo.disciplinaId);
        if (disciplina && disciplina.cursoId !== curso) {
          proximo.disciplinaId = '';
        }
      }

      if (campo === 'cursoId' || campo === 'turmaId' || campo === 'disciplinaId') {
        const turma = this.turmas().find((t) => t.id === proximo.turmaId);
        const regime = turma ? regimeDaModalidade(turma.cursoModalidade) : '';
        const sugestao = sugerirAulasSemana(
          this.disciplinas().find((d) => d.id === proximo.disciplinaId)?.cargaHoraria ?? null,
          regime,
          this.minutosPorAulaDa(turma),
        );
        if (sugestao && !this.aulasSemanaEditado()) {
          proximo.aulasSemana = sugestao.aulasSemana;
        }

        const tipoSala =
          this.disciplinas().find((d) => d.id === proximo.disciplinaId)?.tipoSalaRequerido ?? null;
        const elegiveis = salasElegiveis(this.salas(), tipoSala);
        proximo.salaIds = proximo.salaIds.filter((id) => !id || elegiveis.some((s) => s.id === id));
      }
      return proximo;
    });
  }

  adicionarProfessor(): void {
    this.rascunho.update((r) => ({
      ...r,
      professores: [...r.professores, vinculoVazio()],
    }));
  }

  removerProfessor(indice: number): void {
    this.rascunho.update((r) => ({
      ...r,
      professores: r.professores.filter((_, i) => i !== indice),
    }));
  }

  atualizarProfessor<K extends keyof RascunhoVinculo>(
    indice: number,
    campo: K,
    valor: RascunhoVinculo[K],
  ): void {
    this.rascunho.update((r) => ({
      ...r,
      professores: r.professores.map((p, i) => (i === indice ? { ...p, [campo]: valor } : p)),
    }));
  }

  abrirNovo(): void {
    this.editando.set(null);
    this.rascunho.set(rascunhoVazio());
    this.aulasSemanaEditado.set(false);
    this.erroForm.set(null);
    this.dialogAberto.set(true);
  }

  editar(oferta: Oferta): void {
    this.editando.set(oferta);
    this.rascunho.set({
      cursoId: this.turmas().find((t) => t.id === oferta.turmaId)?.cursoId ?? '',
      turmaId: oferta.turmaId,
      disciplinaId: oferta.disciplinaId,
      aulasSemana: oferta.aulasSemana,
      salaIds: oferta.salas.map((s) => s.salaId),
      observacoes: oferta.observacoes ?? '',
      professores: oferta.professores.map((p) => ({
        professorId: p.professorId,
        proporcaoCarga: p.proporcaoCarga,
      })),
    });
    this.aulasSemanaEditado.set(true);
    this.erroForm.set(null);
    this.dialogAberto.set(true);
  }

  fecharDialog(): void {
    this.dialogAberto.set(false);
  }

  salvar(): void {
    const periodo = this.periodoState.selecionado();
    if (!periodo) {
      this.erroForm.set('Selecione um período letivo.');
      return;
    }
    const r = this.rascunho();
    if (!r.turmaId || !r.disciplinaId) {
      this.erroForm.set('Turma e disciplina são obrigatórias.');
      return;
    }
    if (r.aulasSemana == null || r.aulasSemana < 1) {
      this.erroForm.set('Informe as aulas por semana (valor ≥ 1).');
      return;
    }

    const professores = r.professores
      .filter((p) => p.professorId)
      .map((p) => ({
        professorId: p.professorId,
        proporcaoCarga: p.proporcaoCarga ?? 0,
      }));
    if (professores.length === 0) {
      this.erroForm.set('A oferta precisa de pelo menos um docente.');
      return;
    }
    if (professores.length === 1) {
      professores[0].proporcaoCarga = 100;
    } else {
      const soma = professores.reduce((s, p) => s + p.proporcaoCarga, 0);
      if (Math.round(soma * 100) / 100 !== 100) {
        this.erroForm.set(`As proporções de carga devem somar 100% (soma atual: ${soma}%).`);
        return;
      }
    }
    this.erroForm.set(null);

    const dados: CriarOferta = {
      turmaId: r.turmaId,
      disciplinaId: r.disciplinaId,
      periodoLetivoId: periodo.id,
      aulasSemana: r.aulasSemana,
      salaIds: r.salaIds.filter((id) => id),
      observacoes: r.observacoes.trim() || null,
      professores,
    };
    const alvo = this.editando();
    this.salvando.set(true);

    const requisicao = alvo
      ? this.api.atualizarOferta(alvo.id, dados)
      : this.api.criarOferta(dados);

    requisicao.subscribe({
      next: (oferta) => {
        this.ofertas.update((lista) =>
          alvo ? lista.map((o) => (o.id === oferta.id ? oferta : o)) : [...lista, oferta],
        );
        this.toast.sucesso(
          `Oferta ${alvo ? 'atualizada' : 'cadastrada'}`,
          `${oferta.turmaNome} · ${oferta.disciplinaCodigo}`,
        );
        this.salvando.set(false);
        this.fecharDialog();
      },
      error: (err) => {
        this.erroForm.set(mensagemErro(err, 'Não foi possível salvar a oferta.'));
        this.salvando.set(false);
      },
    });
  }

  pedirRemocao(oferta: Oferta): void {
    this.removendo.set(oferta);
  }

  cancelarRemocao(): void {
    this.removendo.set(null);
  }

  confirmarRemocao(): void {
    const alvo = this.removendo();
    if (!alvo) return;
    this.salvando.set(true);
    this.api.removerOferta(alvo.id).subscribe({
      next: () => {
        this.ofertas.update((lista) => lista.filter((o) => o.id !== alvo.id));
        this.toast.sucesso('Oferta removida');
        this.salvando.set(false);
        this.removendo.set(null);
      },
      error: (err) => {
        this.toast.erro(
          'Falha ao remover',
          mensagemErro(err, 'Não foi possível remover a oferta.'),
        );
        this.salvando.set(false);
        this.removendo.set(null);
      },
    });
  }
}
