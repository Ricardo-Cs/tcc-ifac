import { TestBed } from '@angular/core/testing';
import { Usuario } from '../models/usuario.models';
import { Sessao } from './sessao';

const usuario: Usuario = {
  id: '1',
  nome: 'Ana',
  email: 'ana@ifac.edu.br',
  papel: 'COMISSAO',
  ativo: true,
  senhaProvisoria: false,
};

function criar(): Sessao {
  TestBed.resetTestingModule();
  return TestBed.inject(Sessao);
}

describe('Sessao', () => {
  beforeEach(() => localStorage.clear());

  it('começa deslogada sem dados salvos', () => {
    const sessao = criar();
    expect(sessao.logado()).toBe(false);
    expect(sessao.usuario()).toBeNull();
  });

  it('entrar guarda token e usuário e persiste no localStorage', () => {
    const sessao = criar();
    sessao.entrar({ token: 'abc', usuario });
    expect(sessao.logado()).toBe(true);
    expect(sessao.token()).toBe('abc');
    expect(localStorage.getItem('sighora:token')).toBe('abc');
  });

  it('restaura a sessão salva ao ser recriada', () => {
    criar().entrar({ token: 'abc', usuario });
    const restaurada = criar();
    expect(restaurada.logado()).toBe(true);
    expect(restaurada.usuario()).toEqual(usuario);
  });

  it('sair limpa o estado e o localStorage', () => {
    const sessao = criar();
    sessao.entrar({ token: 'abc', usuario });
    sessao.sair();
    expect(sessao.logado()).toBe(false);
    expect(localStorage.getItem('sighora:token')).toBeNull();
    expect(localStorage.getItem('sighora:usuario')).toBeNull();
  });

  it('atualizarUsuario troca só o usuário', () => {
    const sessao = criar();
    sessao.entrar({ token: 'abc', usuario });
    sessao.atualizarUsuario({ ...usuario, senhaProvisoria: true });
    expect(sessao.usuario()?.senhaProvisoria).toBe(true);
    expect(sessao.token()).toBe('abc');
  });

  it('ignora usuário salvo com JSON inválido', () => {
    localStorage.setItem('sighora:usuario', '{quebrado');
    expect(criar().usuario()).toBeNull();
  });
});
