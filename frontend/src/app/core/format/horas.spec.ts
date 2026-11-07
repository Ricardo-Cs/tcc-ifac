import { formatarHoras } from './horas';

describe('formatarHoras', () => {
  it.each([
    [0, '0h'],
    [1, '1h'],
    [2.5, '2h30'],
    [1.25, '1h15'],
    [0.1, '0h06'],
    [40, '40h'],
  ])('formata %s como %s', (entrada, esperado) => {
    expect(formatarHoras(entrada)).toBe(esperado);
  });

  it('arredonda para o minuto mais próximo', () => {
    expect(formatarHoras(1 / 3)).toBe('0h20');
  });
});
