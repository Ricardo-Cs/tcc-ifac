import { Modalidade, Turno } from '../academico/enums';
import { SlotSnapshot, chaveProfessorSlot } from './snapshot';
import {
  alocacao,
  curso,
  montarSnapshot,
  oferta,
  professor,
  slot,
  turma,
} from './fixtures';
import {
  GeradorGradeInicialGuloso,
  gerarGradeInicial,
} from './gerar-grade-inicial';

describe('gerarGradeInicial', () => {
  it('aloca uma oferta sem alocação no primeiro slot livre do turno do curso', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' })],
      slots: [
        slot({ id: 'seg-m1', diaSemana: 1, turno: Turno.MANHA, ordem: 1 }),
        slot({ id: 'seg-t1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
      ],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
      ],
    });

    const propostas = gerarGradeInicial(snapshot);

    expect(propostas).toEqual([{ ofertaId: 'o1', slotHorarioId: 'seg-t1' }]);
  });

  it('evita slot onde o professor da oferta já está ocupado', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [
        turma({ id: 't1', cursoId: 'c1' }),
        turma({ id: 't2', cursoId: 'c1' }),
      ],
      professores: [professor({ id: 'p1' })],
      slots: [
        slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
        slot({ id: 's2', diaSemana: 1, turno: Turno.TARDE, ordem: 2 }),
      ],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
        oferta({
          id: 'o2',
          turmaId: 't2',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
      ],
      alocacoes: [alocacao({ id: 'a1', ofertaId: 'o1', slotId: 's1' })],
    });

    const propostas = gerarGradeInicial(snapshot);

    expect(propostas).toEqual([{ ofertaId: 'o2', slotHorarioId: 's2' }]);
  });

  it('evita slot onde a turma da oferta já está ocupada', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' }), professor({ id: 'p2' })],
      slots: [
        slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
        slot({ id: 's2', diaSemana: 1, turno: Turno.TARDE, ordem: 2 }),
      ],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
        oferta({
          id: 'o2',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p2'],
        }),
      ],
      alocacoes: [alocacao({ id: 'a1', ofertaId: 'o1', slotId: 's1' })],
    });

    const propostas = gerarGradeInicial(snapshot);

    expect(propostas).toEqual([{ ofertaId: 'o2', slotHorarioId: 's2' }]);
  });

  it('evita slot com restrição do professor, legal ou pessoal', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' })],
      slots: [
        slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
        slot({ id: 's2', diaSemana: 1, turno: Turno.TARDE, ordem: 2 }),
        slot({ id: 's3', diaSemana: 1, turno: Turno.TARDE, ordem: 3 }),
      ],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
      ],
      restricoes: [
        [chaveProfessorSlot('p1', 's1'), true],
        [chaveProfessorSlot('p1', 's2'), false],
      ],
    });

    const propostas = gerarGradeInicial(snapshot);

    expect(propostas).toEqual([{ ofertaId: 'o1', slotHorarioId: 's3' }]);
  });

  it('preenche todas as aulas restantes em slots distintos', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' })],
      slots: [
        slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
        slot({ id: 's2', diaSemana: 1, turno: Turno.TARDE, ordem: 2 }),
        slot({ id: 's3', diaSemana: 2, turno: Turno.TARDE, ordem: 1 }),
      ],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 3,
          professorIds: ['p1'],
        }),
      ],
    });

    const propostas = gerarGradeInicial(snapshot);

    expect(propostas).toHaveLength(3);
    expect(new Set(propostas.map((p) => p.slotHorarioId)).size).toBe(3);
  });

  it('curso INTEGRADO prefere slots de manhã E tarde', () => {
    const snapshot = montarSnapshot({
      cursos: [
        curso({
          id: 'c1',
          modalidade: Modalidade.INTEGRADO,
          turnoPadrao: Turno.MANHA,
        }),
      ],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' })],
      slots: [
        slot({ id: 'noite', diaSemana: 1, turno: Turno.NOITE, ordem: 1 }),
        slot({ id: 'tarde', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
      ],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
      ],
    });

    const propostas = gerarGradeInicial(snapshot);

    expect(propostas).toEqual([{ ofertaId: 'o1', slotHorarioId: 'tarde' }]);
  });

  describe('espalhamento pela semana', () => {
    const semana = [1, 2].flatMap((dia) =>
      [1, 2, 3, 4].map((ordem) =>
        slot({
          id: `d${dia}-${ordem}`,
          diaSemana: dia,
          turno: Turno.TARDE,
          ordem,
        }),
      ),
    );

    function umaOferta(
      aulasSemana: number,
      alocacoes = [] as ReturnType<typeof alocacao>[],
    ) {
      return montarSnapshot({
        cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
        turmas: [turma({ id: 't1', cursoId: 'c1' })],
        professores: [professor({ id: 'p1' })],
        slots: semana,
        ofertas: [
          oferta({
            id: 'o1',
            turmaId: 't1',
            aulasSemana,
            professorIds: ['p1'],
          }),
        ],
        alocacoes,
      });
    }

    function slotsPropostos(snapshot: ReturnType<typeof montarSnapshot>) {
      return gerarGradeInicial(snapshot).map((p) => p.slotHorarioId);
    }

    it('divide 4 aulas em dois blocos geminados, em dias diferentes', () => {
      expect(slotsPropostos(umaOferta(4))).toEqual([
        'd1-1',
        'd1-2',
        'd2-1',
        'd2-2',
      ]);
    });

    it('3 aulas viram um bloco de 2 e uma aula avulsa em outro dia', () => {
      expect(slotsPropostos(umaOferta(3))).toEqual(['d1-1', 'd1-2', 'd2-1']);
    });

    it('não repete o dia em que a oferta já tem aula na grade', () => {
      const snapshot = umaOferta(3, [
        alocacao({ id: 'a1', ofertaId: 'o1', slotId: 'd1-3' }),
      ]);

      expect(slotsPropostos(snapshot)).toEqual(['d2-1', 'd2-2']);
    });

    it('volta ao primeiro slot livre quando não há dia novo', () => {
      expect(slotsPropostos(umaOferta(5))).toEqual([
        'd1-1',
        'd1-2',
        'd2-1',
        'd2-2',
        'd1-3',
      ]);
    });

    it('bloco geminado exige slots consecutivos livres', () => {
      const snapshot = montarSnapshot({
        cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
        turmas: [turma({ id: 't1', cursoId: 'c1' })],
        professores: [professor({ id: 'p1' }), professor({ id: 'p2' })],
        slots: semana,
        ofertas: [
          oferta({
            id: 'o1',
            turmaId: 't1',
            aulasSemana: 1,
            professorIds: ['p1'],
          }),
          oferta({
            id: 'o2',
            turmaId: 't1',
            aulasSemana: 2,
            professorIds: ['p2'],
          }),
        ],
        alocacoes: [alocacao({ id: 'a1', ofertaId: 'o1', slotId: 'd1-2' })],
      });

      expect(gerarGradeInicial(snapshot)).toEqual([
        { ofertaId: 'o2', slotHorarioId: 'd1-3' },
        { ofertaId: 'o2', slotHorarioId: 'd1-4' },
      ]);
    });
  });

  describe('ordem das ofertas', () => {
    function disputaPeloSlot(ordemDeEntrada: string[]) {
      const ofertas = {
        o1: oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
        o2: oferta({
          id: 'o2',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p2'],
        }),
      };
      return montarSnapshot({
        cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
        turmas: [turma({ id: 't1', cursoId: 'c1' })],
        professores: [professor({ id: 'p1' }), professor({ id: 'p2' })],
        slots: [
          slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 }),
          slot({ id: 's2', diaSemana: 1, turno: Turno.TARDE, ordem: 2 }),
        ],
        ofertas: ordemDeEntrada.map((id) => ofertas[id as 'o1' | 'o2']),
        restricoes: [[chaveProfessorSlot('p2', 's2'), false]],
      });
    }

    it('aloca primeiro a oferta mais restrita', () => {
      expect(gerarGradeInicial(disputaPeloSlot(['o1', 'o2']))).toEqual([
        { ofertaId: 'o2', slotHorarioId: 's1' },
        { ofertaId: 'o1', slotHorarioId: 's2' },
      ]);
    });

    it('o resultado não depende da ordem em que as ofertas chegam', () => {
      expect(gerarGradeInicial(disputaPeloSlot(['o2', 'o1']))).toEqual(
        gerarGradeInicial(disputaPeloSlot(['o1', 'o2'])),
      );
    });
  });

  it('não propõe nada quando não há slot livre para a oferta', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' })],
      slots: [slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 })],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
      ],
      restricoes: [[chaveProfessorSlot('p1', 's1'), true]],
    });

    expect(gerarGradeInicial(snapshot)).toEqual([]);
  });

  describe('sábado conforme o turno do curso', () => {
    const gerar = (
      turnoPadrao: Turno,
      aulasSemana: number,
      slots: SlotSnapshot[],
    ) =>
      gerarGradeInicial(
        montarSnapshot({
          cursos: [curso({ id: 'c1', turnoPadrao })],
          turmas: [turma({ id: 't1', cursoId: 'c1' })],
          professores: [professor({ id: 'p1' })],
          slots,
          ofertas: [
            oferta({
              id: 'o1',
              turmaId: 't1',
              aulasSemana,
              professorIds: ['p1'],
            }),
          ],
        }),
      ).map((p) => p.slotHorarioId);

    const segundaManha = slot({
      id: 'seg-m1',
      diaSemana: 1,
      turno: Turno.MANHA,
      ordem: 1,
    });
    const sextaNoite = slot({
      id: 'sex-n1',
      diaSemana: 5,
      turno: Turno.NOITE,
      ordem: 1,
    });
    const sabadoManha = slot({
      id: 'sab-m1',
      diaSemana: 6,
      turno: Turno.MANHA,
      ordem: 1,
    });
    const sabadoTarde = slot({
      id: 'sab-t1',
      diaSemana: 6,
      turno: Turno.TARDE,
      ordem: 1,
    });
    const sabadoNoite = slot({
      id: 'sab-n1',
      diaSemana: 6,
      turno: Turno.NOITE,
      ordem: 1,
    });

    const sabado = [sabadoManha, sabadoTarde, sabadoNoite];

    it('noturno usa as noites, depois só o sábado à tarde, depois o resto', () => {
      expect(
        gerar(Turno.NOITE, 5, [segundaManha, ...sabado, sextaNoite]),
      ).toEqual(['sex-n1', 'sab-t1', 'seg-m1']);
    });

    it('matutino e vespertino usam só o sábado de manhã', () => {
      expect(gerar(Turno.MANHA, 3, sabado)).toEqual(['sab-m1']);
      expect(gerar(Turno.TARDE, 3, sabado)).toEqual(['sab-m1']);
    });
  });

  it('lida com grade vazia', () => {
    expect(gerarGradeInicial(montarSnapshot({}))).toEqual([]);
  });
});

describe('GeradorGradeInicialGuloso', () => {
  it('delega para gerarGradeInicial', () => {
    const snapshot = montarSnapshot({
      cursos: [curso({ id: 'c1', turnoPadrao: Turno.TARDE })],
      turmas: [turma({ id: 't1', cursoId: 'c1' })],
      professores: [professor({ id: 'p1' })],
      slots: [slot({ id: 's1', diaSemana: 1, turno: Turno.TARDE, ordem: 1 })],
      ofertas: [
        oferta({
          id: 'o1',
          turmaId: 't1',
          aulasSemana: 1,
          professorIds: ['p1'],
        }),
      ],
    });

    expect(new GeradorGradeInicialGuloso().gerar(snapshot)).toEqual(
      gerarGradeInicial(snapshot),
    );
  });
});
