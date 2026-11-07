import { HttpErrorResponse } from '@angular/common/http';
import { mensagemErro } from './erro-http';

describe('mensagemErro', () => {
  const reserva = 'Falha ao salvar.';

  it('avisa sobre falha de conexão quando o status é 0', () => {
    const erro = new HttpErrorResponse({ status: 0 });
    expect(mensagemErro(erro, reserva)).toContain('Não foi possível conectar');
  });

  it('junta as mensagens quando o servidor devolve uma lista', () => {
    const erro = new HttpErrorResponse({ status: 400, error: { message: ['a', 'b'] } });
    expect(mensagemErro(erro, reserva)).toBe('a · b');
  });

  it('usa a mensagem em texto do servidor', () => {
    const erro = new HttpErrorResponse({ status: 409, error: { message: 'Já existe.' } });
    expect(mensagemErro(erro, reserva)).toBe('Já existe.');
  });

  it('usa a reserva quando a mensagem está vazia', () => {
    const erro = new HttpErrorResponse({ status: 500, error: { message: '  ' } });
    expect(mensagemErro(erro, reserva)).toBe(reserva);
  });

  it('usa a reserva para erros que não são HTTP', () => {
    expect(mensagemErro(new Error('x'), reserva)).toBe(reserva);
  });
});
