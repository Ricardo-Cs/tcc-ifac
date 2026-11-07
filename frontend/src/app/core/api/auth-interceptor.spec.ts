import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Sessao } from '../auth/sessao';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;
  let sessao: Sessao;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
    sessao = TestBed.inject(Sessao);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => controle.verify());

  const usuario = {
    id: '1',
    nome: 'U',
    email: 'u@ifac.edu.br',
    papel: 'ADMIN' as const,
    ativo: true,
    senhaProvisoria: false,
  };

  it('não envia Authorization sem sessão', () => {
    http.get('/api/x').subscribe();
    const req = controle.expectOne('/api/x');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('anexa o token Bearer quando há sessão', () => {
    sessao.entrar({ token: 'abc', usuario });
    http.get('/api/x').subscribe();
    const req = controle.expectOne('/api/x');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush({});
  });

  it('encerra a sessão e vai ao login num 401', () => {
    sessao.entrar({ token: 'abc', usuario });
    http.get('/api/x').subscribe({ error: () => undefined });
    controle.expectOne('/api/x').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(sessao.logado()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('poupa o login do redirecionamento num 401', () => {
    sessao.entrar({ token: 'abc', usuario });
    http.post('/api/auth/login', {}).subscribe({ error: () => undefined });
    controle.expectOne('/api/auth/login').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(sessao.logado()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('repassa outros erros sem encerrar a sessão', () => {
    sessao.entrar({ token: 'abc', usuario });
    http.get('/api/x').subscribe({ error: () => undefined });
    controle.expectOne('/api/x').flush({}, { status: 500, statusText: 'Erro' });
    expect(sessao.logado()).toBe(true);
  });
});
