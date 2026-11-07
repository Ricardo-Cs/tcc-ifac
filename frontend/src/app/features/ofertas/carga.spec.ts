import { HorarioTurno } from '../../core/models/academico.models';
import { minutosPorAulaDoTurno, regimeDaModalidade, sugerirAulasSemana } from './carga';

describe('regimeDaModalidade', () => {
  it('integrado é anual', () => {
    expect(regimeDaModalidade('INTEGRADO')).toBe('ANUAL');
  });

  it('as demais modalidades são semestrais', () => {
    expect(regimeDaModalidade('SUPERIOR' as never)).toBe('SEMESTRAL');
  });
});

describe('minutosPorAulaDoTurno', () => {
  const horarios = [
    {
      turno: 'MANHA',
      aulas: [
        { horaInicio: '07:30', horaFim: '08:20' },
        { horaInicio: '08:20', horaFim: '09:10' },
      ],
    },
    { turno: 'TARDE', aulas: [] },
  ] as unknown as HorarioTurno[];

  it('calcula a duração média das aulas do turno', () => {
    expect(minutosPorAulaDoTurno(horarios, 'MANHA')).toBe(50);
  });

  it('devolve null para turno sem aulas', () => {
    expect(minutosPorAulaDoTurno(horarios, 'TARDE')).toBeNull();
  });

  it('devolve null para turno ausente ou indefinido', () => {
    expect(minutosPorAulaDoTurno(horarios, 'NOITE')).toBeNull();
    expect(minutosPorAulaDoTurno(horarios, null)).toBeNull();
  });
});

describe('sugerirAulasSemana', () => {
  it('divide a carga pelas aulas e semanas do regime semestral', () => {
    const r = sugerirAulasSemana(60, 'SEMESTRAL', 50);
    expect(r).not.toBeNull();
    expect(r!.semanas).toBe(18);
    expect(r!.aulasNoPeriodo).toBe(72);
    expect(r!.exato).toBe(4);
    expect(r!.aulasSemana).toBe(4);
  });

  it('usa 36 semanas no regime anual', () => {
    expect(sugerirAulasSemana(60, 'ANUAL', 50)!.semanas).toBe(36);
  });

  it('nunca sugere menos de uma aula por semana', () => {
    expect(sugerirAulasSemana(1, 'ANUAL', 50)!.aulasSemana).toBe(1);
  });

  it.each([
    [null, 'SEMESTRAL', 50],
    [0, 'SEMESTRAL', 50],
    [60, '', 50],
    [60, 'SEMESTRAL', null],
  ] as const)('devolve null para entrada incompleta (%s, %s, %s)', (carga, regime, minutos) => {
    expect(sugerirAulasSemana(carga, regime, minutos)).toBeNull();
  });
});
