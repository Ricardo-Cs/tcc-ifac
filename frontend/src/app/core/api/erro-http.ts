import { HttpErrorResponse } from '@angular/common/http';

export function mensagemErro(erro: unknown, reserva: string): string {
  if (erro instanceof HttpErrorResponse) {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Tente novamente em instantes.';
    }
    const msg = erro.error?.message;
    if (Array.isArray(msg) && msg.length > 0) return msg.join(' · ');
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return reserva;
}
