import { Sala } from './models/academico.models';
import { rotuloTipoSala, salasElegiveis } from './salas';

const sala = (id: string, tipo: Sala['tipo'], ativa = true): Sala => ({
  id,
  nome: id,
  tipo,
  capacidade: null,
  ativa,
});

describe('rotuloTipoSala', () => {
  it('traduz o tipo conhecido', () => {
    expect(rotuloTipoSala('LABORATORIO')).toBe('Laboratório');
  });

  it('devolve o próprio valor quando o tipo é desconhecido', () => {
    expect(rotuloTipoSala('OUTRO')).toBe('OUTRO');
  });
});

describe('salasElegiveis', () => {
  const salas = [
    sala('comum', 'COMUM'),
    sala('lab', 'LABORATORIO'),
    sala('quadra', 'QUADRA'),
    sala('lab-inativo', 'LABORATORIO', false),
  ];

  it('sem tipo requerido devolve todas as ativas', () => {
    expect(salasElegiveis(salas, null).map((s) => s.id)).toEqual(['comum', 'lab', 'quadra']);
  });

  it('com tipo requerido aceita o tipo e salas comuns', () => {
    expect(salasElegiveis(salas, 'LABORATORIO').map((s) => s.id)).toEqual(['comum', 'lab']);
  });

  it('descarta salas inativas', () => {
    expect(salasElegiveis(salas, 'LABORATORIO').map((s) => s.id)).not.toContain('lab-inativo');
  });

  it('mantém a sala atual mesmo inativa ou de outro tipo', () => {
    const ids = salasElegiveis(salas, 'QUADRA', 'lab-inativo').map((s) => s.id);
    expect(ids).toContain('lab-inativo');
  });
});
