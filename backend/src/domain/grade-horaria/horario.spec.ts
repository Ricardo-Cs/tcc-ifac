import { duracaoEmMinutos, emMinutos, formatarDuracao } from './horario';

describe('horario', () => {
  it('converte "HH:MM:SS" em minutos desde a meia-noite', () => {
    expect(emMinutos('07:30:00')).toBe(450);
    expect(emMinutos('22:20:00')).toBe(1340);
    expect(emMinutos('00:00:00')).toBe(0);
  });

  it('calcula a duração da aula pelo início e fim na matriz', () => {
    expect(
      duracaoEmMinutos({ horaInicio: '07:30:00', horaFim: '08:20:00' }),
    ).toBe(50);
    expect(
      duracaoEmMinutos({ horaInicio: '19:00:00', horaFim: '19:45:00' }),
    ).toBe(45);
  });

  it('formata a duração em horas e minutos', () => {
    expect(formatarDuracao(50)).toBe('50min');
    expect(formatarDuracao(60)).toBe('1h');
    expect(formatarDuracao(550)).toBe('9h10');
  });
});
