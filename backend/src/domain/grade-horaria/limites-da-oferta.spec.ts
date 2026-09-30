import {
  LimiteDaOfertaError,
  garantirHorarioLivreNaOferta,
  garantirVagaNaOferta,
} from './limites-da-oferta';

describe('garantirVagaNaOferta', () => {
  it('permite alocar enquanto houver aula pendente', () => {
    expect(() => garantirVagaNaOferta(0, 4)).not.toThrow();
    expect(() => garantirVagaNaOferta(3, 4)).not.toThrow();
  });

  it('recusa quando a oferta já tem todas as aulas semanais', () => {
    expect(() => garantirVagaNaOferta(4, 4)).toThrow(LimiteDaOfertaError);
  });

  it('recusa quando a oferta já está em excesso', () => {
    expect(() => garantirVagaNaOferta(5, 4)).toThrow(LimiteDaOfertaError);
  });
});

describe('garantirHorarioLivreNaOferta', () => {
  it('permite quando a oferta não ocupa o horário', () => {
    expect(() => garantirHorarioLivreNaOferta(false)).not.toThrow();
  });

  it('recusa quando a oferta já ocupa o horário', () => {
    expect(() => garantirHorarioLivreNaOferta(true)).toThrow(
      LimiteDaOfertaError,
    );
  });
});
