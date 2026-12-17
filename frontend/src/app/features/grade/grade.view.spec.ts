import { Aula, Conflito, Slot } from '../../core/models/grade.models';
import {
  chaveCelula,
  hhmm,
  mapaConflitosPorAula,
  mapaSeveridadePorAula,
  montarLinhas,
  turnosDaMontagem,
} from './grade.view';

const conflito = (chave: string, severidade: Conflito['severidade'], ids: string[]): Conflito =>
  ({ chave, tipo: 'SALA_OCUPADA', severidade, mensagem: '', alocacoesEnvolvidas: ids }) as Conflito;

const slot = (id: string, dia: number, turno: string, ordem: number, ini: string, fim: string) =>
  ({ id, diaSemana: dia, turno, ordem, horaInicio: ini, horaFim: fim }) as unknown as Slot;

const aula = (id: string, slotAula: Slot | null, cursoId: string | null = null) =>
  ({ id, slot: slotAula, cursoId }) as unknown as Aula;

describe('hhmm e chaveCelula', () => {
  it('corta os segundos da hora', () => {
    expect(hhmm('07:30:00')).toBe('07:30');
  });

  it('monta a chave da célula', () => {
    expect(chaveCelula(2, 'MANHA', 1)).toBe('2-MANHA-1');
  });
});

describe('mapaSeveridadePorAula', () => {
  it('guarda a severidade mais grave de cada aula', () => {
    const mapa = mapaSeveridadePorAula([
      conflito('a', 'FRACO', ['x', 'y']),
      conflito('b', 'FORTE', ['x']),
      conflito('c', 'POTENCIAL', ['y']),
    ]);
    expect(mapa.get('x')).toBe('FORTE');
    expect(mapa.get('y')).toBe('POTENCIAL');
  });
});

describe('mapaConflitosPorAula', () => {
  it('agrupa os conflitos por aula envolvida', () => {
    const a = conflito('a', 'FRACO', ['x', 'y']);
    const b = conflito('b', 'FORTE', ['x']);
    const mapa = mapaConflitosPorAula([a, b]);
    expect(mapa.get('x')).toEqual([a, b]);
    expect(mapa.get('y')).toEqual([a]);
    expect(mapa.get('z')).toBeUndefined();
  });
});

describe('montarLinhas', () => {
  const s1 = slot('s1', 1, 'MANHA', 1, '07:30:00', '08:20:00');
  const s2 = slot('s2', 1, 'TARDE', 1, '13:30:00', '14:20:00');
  const s3 = slot('s3', 1, 'MANHA', 2, '08:20:00', '09:10:00');
  const slots = [s2, s3, s1];

  const montar = (turnos: Set<string> | null = null, aulas: Aula[] = []) =>
    montarLinhas(aulas, slots, new Map(), new Map([['c1', 'INF']]), turnos, new Map());

  it('ordena as linhas por turno e ordem', () => {
    const linhas = montar();
    expect(linhas.map((l) => l.faixa)).toEqual(['07:30 – 08:20', '08:20 – 09:10', '13:30 – 14:20']);
  });

  it('marca o início de cada novo turno', () => {
    expect(montar().map((l) => l.iniciaTurno)).toEqual([false, false, true]);
  });

  it('gera uma célula por dia da semana', () => {
    expect(montar()[0].celulas).toHaveLength(6);
  });

  it('filtra pelos turnos informados', () => {
    const linhas = montar(new Set(['TARDE']));
    expect(linhas).toHaveLength(1);
    expect(linhas[0].turnoRotulo).toBe('Tarde');
  });

  it('coloca a aula na célula do seu slot com a sigla do curso', () => {
    const linhas = montar(null, [aula('a1', s1, 'c1'), aula('a2', null)]);
    const segunda = linhas[0].celulas[0];
    expect(segunda.aulas).toHaveLength(1);
    expect(segunda.aulas[0].sigla).toBe('INF');
    expect(segunda.aulas[0].severidade).toBeNull();
    expect(linhas[0].celulas[1].aulas).toHaveLength(0);
  });
});

describe('sábado na montagem', () => {
  const slots = [1, 6].flatMap((dia) =>
    ['MANHA', 'TARDE', 'NOITE'].map((turno) =>
      slot(`${dia}-${turno}`, dia, turno, 1, '07:00:00', '07:50:00'),
    ),
  );
  const noturno = new Set(['NOITE']);

  const abertas = (turnosDoCurso: Set<string> | null, aulas: Aula[] = []) =>
    montarLinhas(aulas, slots, new Map(), new Map(), null, new Map(), turnosDoCurso)
      .flatMap((l) => l.celulas)
      .filter((c) => c.aberta)
      .map((c) => chaveCelula(c.dia, c.turno, c.ordem));

  it('abre só a tarde de sábado para o curso noturno', () => {
    expect(abertas(noturno)).toEqual(['6-TARDE-1', '1-NOITE-1']);
  });

  it('abre só a manhã de sábado para cursos matutino, vespertino e integrado', () => {
    expect(abertas(new Set(['MANHA']))).toEqual(['1-MANHA-1', '6-MANHA-1']);
    expect(abertas(new Set(['TARDE']))).toEqual(['6-MANHA-1', '1-TARDE-1']);
    expect(abertas(new Set(['MANHA', 'TARDE']))).toEqual(['1-MANHA-1', '6-MANHA-1', '1-TARDE-1']);
  });

  it('sem curso selecionado, fecha só o sábado à noite', () => {
    expect(abertas(null)).toEqual([
      '1-MANHA-1',
      '6-MANHA-1',
      '1-TARDE-1',
      '6-TARDE-1',
      '1-NOITE-1',
    ]);
  });

  it('mantém visível a aula que já está em célula fechada', () => {
    const linhas = montarLinhas(
      [aula('a1', slots[5])],
      slots,
      new Map(),
      new Map(),
      null,
      new Map(),
      noturno,
    );
    const sabadoNoite = linhas[2].celulas[5];
    expect(sabadoNoite.aberta).toBe(false);
    expect(sabadoNoite.aulas).toHaveLength(1);
  });

  it('compacta as linhas fora do turno do curso que estão sem aula', () => {
    const compactas = (aulas: Aula[]) =>
      montarLinhas(aulas, slots, new Map(), new Map(), null, new Map(), noturno).map(
        (l) => l.compacta,
      );
    expect(compactas([])).toEqual([true, true, false]);
    expect(compactas([aula('a1', slots[4])])).toEqual([true, false, false]);
  });

  it('mostra o turno do curso, o do sábado e os que já têm aula', () => {
    const manha = new Set(['MANHA']);
    expect([...turnosDaMontagem(manha, [])]).toEqual(['MANHA']);
    expect([...turnosDaMontagem(new Set(['TARDE']), [])]).toEqual(['MANHA', 'TARDE']);
    expect([...turnosDaMontagem(noturno, [])]).toEqual(['TARDE', 'NOITE']);
    expect(turnosDaMontagem(manha, [aula('a1', slots[2])]).has('NOITE')).toBe(true);
  });
});
