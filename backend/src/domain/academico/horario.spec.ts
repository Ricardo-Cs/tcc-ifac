import { validarAulasDoTurno } from './horario';

describe('validarAulasDoTurno', () => {
  it('aceita aulas em sequência, com ou sem intervalo', () => {
    expect(
      validarAulasDoTurno([
        { horaInicio: '07:00', horaFim: '07:50' },
        { horaInicio: '07:50', horaFim: '08:40' },
        { horaInicio: '09:00', horaFim: '09:50' },
      ]),
    ).toBeNull();
  });

  it('recusa turno sem aulas', () => {
    expect(validarAulasDoTurno([])).toMatch(/pelo menos uma aula/);
  });

  it('recusa horário fora do formato HH:MM', () => {
    expect(
      validarAulasDoTurno([{ horaInicio: '7:00', horaFim: '07:50' }]),
    ).toMatch(/Aula 1.*HH:MM/);
    expect(
      validarAulasDoTurno([{ horaInicio: '24:00', horaFim: '24:50' }]),
    ).toMatch(/HH:MM/);
  });

  it('recusa aula que termina antes de começar', () => {
    expect(
      validarAulasDoTurno([{ horaInicio: '08:00', horaFim: '08:00' }]),
    ).toMatch(/Aula 1.*antes do fim/);
  });

  it('recusa aula que começa antes do fim da anterior', () => {
    expect(
      validarAulasDoTurno([
        { horaInicio: '07:00', horaFim: '07:50' },
        { horaInicio: '07:40', horaFim: '08:30' },
      ]),
    ).toMatch(/Aula 2.*aula 1/);
  });
});
