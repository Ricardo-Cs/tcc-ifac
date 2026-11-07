import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { PapelUsuario, Usuario } from '../models/usuario.models';
import { authGuard } from './auth-guard';
import { papeisGuard } from './papeis-guard';
import { Sessao } from './sessao';
import { trocarSenhaGuard } from './trocar-senha-guard';

const rota = {} as ActivatedRouteSnapshot;
const estado = {} as RouterStateSnapshot;

function usuario(papel: PapelUsuario, senhaProvisoria = false): Usuario {
  return { id: '1', nome: 'U', email: 'u@ifac.edu.br', papel, ativo: true, senhaProvisoria };
}

function executar(guard: typeof authGuard): boolean | UrlTree {
  return TestBed.runInInjectionContext(() => guard(rota, estado)) as boolean | UrlTree;
}

function destino(resultado: boolean | UrlTree): string {
  return TestBed.inject(Router).serializeUrl(resultado as UrlTree);
}

describe('guards de rota', () => {
  let sessao: Sessao;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    sessao = TestBed.inject(Sessao);
  });

  describe('authGuard', () => {
    it('manda para o login sem sessão', () => {
      expect(destino(executar(authGuard))).toBe('/login');
    });

    it('manda trocar a senha provisória', () => {
      sessao.entrar({ token: 't', usuario: usuario('ADMIN', true) });
      expect(destino(executar(authGuard))).toBe('/trocar-senha');
    });

    it('libera usuário logado com senha definitiva', () => {
      sessao.entrar({ token: 't', usuario: usuario('ADMIN') });
      expect(executar(authGuard)).toBe(true);
    });
  });

  describe('trocarSenhaGuard', () => {
    it('manda para o login sem sessão', () => {
      expect(destino(executar(trocarSenhaGuard))).toBe('/login');
    });

    it('manda para a raiz quando a senha já é definitiva', () => {
      sessao.entrar({ token: 't', usuario: usuario('ADMIN') });
      expect(destino(executar(trocarSenhaGuard))).toBe('/');
    });

    it('libera quando a senha é provisória', () => {
      sessao.entrar({ token: 't', usuario: usuario('ADMIN', true) });
      expect(executar(trocarSenhaGuard)).toBe(true);
    });
  });

  describe('papeisGuard', () => {
    const guard = papeisGuard('ADMIN', 'COMISSAO');

    it('libera papel permitido', () => {
      sessao.entrar({ token: 't', usuario: usuario('COMISSAO') });
      expect(executar(guard)).toBe(true);
    });

    it('redireciona papel não permitido para a consulta', () => {
      sessao.entrar({ token: 't', usuario: usuario('CONSULTA') });
      expect(destino(executar(guard))).toBe('/horarios-professor');
    });

    it('redireciona quando não há usuário', () => {
      expect(destino(executar(guard))).toBe('/horarios-professor');
    });
  });
});
