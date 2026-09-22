import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PapelUsuario } from '../models/usuario.models';
import { Sessao } from './sessao';

export const ROTA_PADRAO_CONSULTA = '/horarios-professor';

export function papeisGuard(...papeis: readonly PapelUsuario[]): CanActivateFn {
  return () => {
    const sessao = inject(Sessao);
    const router = inject(Router);
    const papel = sessao.usuario()?.papel;
    if (papel && papeis.includes(papel)) return true;
    return router.createUrlTree([ROTA_PADRAO_CONSULTA]);
  };
}
