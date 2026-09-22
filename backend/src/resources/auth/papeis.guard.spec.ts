import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PapelUsuario } from '@domain/comum/enums';
import { PapeisGuard } from './papeis.guard';
import { PUBLICO } from './publico.decorator';

function contexto(metodo: string, papel?: PapelUsuario): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({
        method: metodo,
        user: papel ? { papel } : undefined,
      }),
    }),
  } as unknown as ExecutionContext;
}

function guardCom(metadados: { publico?: boolean; papeis?: PapelUsuario[] }) {
  const reflector = {
    getAllAndOverride: (chave: string) =>
      chave === PUBLICO ? metadados.publico : metadados.papeis,
  } as unknown as Reflector;
  return new PapeisGuard(reflector);
}

describe('PapeisGuard', () => {
  describe('rota sem @Papeis', () => {
    it.each(['GET', 'HEAD', 'OPTIONS'])('libera %s para CONSULTA', (metodo) => {
      const guard = guardCom({});
      expect(guard.canActivate(contexto(metodo, PapelUsuario.CONSULTA))).toBe(
        true,
      );
    });

    it.each(['POST', 'PUT', 'PATCH', 'DELETE'])(
      'bloqueia %s para CONSULTA',
      (metodo) => {
        const guard = guardCom({});
        expect(() =>
          guard.canActivate(contexto(metodo, PapelUsuario.CONSULTA)),
        ).toThrow(ForbiddenException);
      },
    );

    it.each([PapelUsuario.ADMIN, PapelUsuario.COMISSAO])(
      'libera POST para %s',
      (papel) => {
        const guard = guardCom({});
        expect(guard.canActivate(contexto('POST', papel))).toBe(true);
      },
    );
  });

  describe('@Papeis tem precedência sobre a regra de verbo', () => {
    it('fecha a leitura quando a rota declara apenas ADMIN', () => {
      const guard = guardCom({ papeis: [PapelUsuario.ADMIN] });
      expect(() =>
        guard.canActivate(contexto('GET', PapelUsuario.COMISSAO)),
      ).toThrow(ForbiddenException);
    });

    it('abre a escrita quando a rota declara todos os papéis', () => {
      const guard = guardCom({ papeis: Object.values(PapelUsuario) });
      expect(guard.canActivate(contexto('PATCH', PapelUsuario.CONSULTA))).toBe(
        true,
      );
    });
  });

  describe('rota @Publico', () => {
    it('passa sem usuário autenticado, mesmo em POST', () => {
      const guard = guardCom({ publico: true });
      expect(guard.canActivate(contexto('POST'))).toBe(true);
    });
  });
});
