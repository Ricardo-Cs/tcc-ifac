import { Conflito } from '../../core/models/grade.models';
import {
  cartaoSeveridade,
  mensagemConflitos,
  rotuloSeveridade,
  rotuloTipo,
  SEVERIDADE_RANK,
} from './severidade';

describe('severidade', () => {
  it('ordena forte antes de potencial e potencial antes de fraco', () => {
    expect(SEVERIDADE_RANK.FORTE).toBeLessThan(SEVERIDADE_RANK.POTENCIAL);
    expect(SEVERIDADE_RANK.POTENCIAL).toBeLessThan(SEVERIDADE_RANK.FRACO);
  });

  it('traduz o rótulo da severidade', () => {
    expect(rotuloSeveridade('POTENCIAL')).toBe('Potencial');
  });

  it('usa o estilo neutro quando não há severidade', () => {
    expect(cartaoSeveridade(null)).toBe('border-border bg-card');
  });
});

describe('rotuloTipo', () => {
  it('traduz tipos conhecidos', () => {
    expect(rotuloTipo('SALA_OCUPADA')).toBe('Sala ocupada');
  });

  it('humaniza tipos desconhecidos', () => {
    expect(rotuloTipo('NOVA_REGRA_TESTE')).toBe('Nova regra teste');
  });
});

describe('mensagemConflitos', () => {
  it('junta rótulo e mensagem de cada conflito', () => {
    const conflitos = [
      { tipo: 'SALA_OCUPADA', mensagem: 'Sala 1 em uso.' },
      { tipo: 'TURMA_DUPLICADA', mensagem: 'Turma repetida.' },
    ] as Conflito[];
    expect(mensagemConflitos(conflitos)).toBe(
      'Sala ocupada: Sala 1 em uso. · Turma em duas aulas: Turma repetida.',
    );
  });

  it('devolve texto vazio sem conflitos', () => {
    expect(mensagemConflitos([])).toBe('');
  });
});
