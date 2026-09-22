import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PapelUsuario } from '@domain/comum/enums';
import { PayloadToken } from '@application/auth/auth.service';
import { PAPEIS } from './papeis.decorator';
import { PUBLICO } from './publico.decorator';

const METODOS_DE_LEITURA = new Set(['GET', 'HEAD', 'OPTIONS']);

const PAPEIS_DE_ESCRITA: readonly PapelUsuario[] = [
  PapelUsuario.ADMIN,
  PapelUsuario.COMISSAO,
];

@Injectable()
export class PapeisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const publico = this.reflector.getAllAndOverride<boolean>(PUBLICO, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (publico) return true;

    const req = ctx
      .switchToHttp()
      .getRequest<Request & { user: PayloadToken }>();

    const declarados = this.reflector.getAllAndOverride<PapelUsuario[]>(
      PAPEIS,
      [ctx.getHandler(), ctx.getClass()],
    );

    const permitidos =
      declarados && declarados.length > 0
        ? declarados
        : METODOS_DE_LEITURA.has(req.method)
          ? null
          : PAPEIS_DE_ESCRITA;

    if (permitidos === null) return true;

    if (!permitidos.includes(req.user.papel)) {
      throw new ForbiddenException('Você não tem permissão para esta ação.');
    }
    return true;
  }
}
