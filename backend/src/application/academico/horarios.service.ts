import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Turno } from '@domain/academico/enums';
import {
  HORARIOS_REPOSITORY,
  HorarioTurno,
  NovaAulaDoTurno,
  validarAulasDoTurno,
} from '@domain/academico/horario';
import type { HorariosRepository } from '@domain/academico/horario';

@Injectable()
export class HorariosService {
  constructor(
    @Inject(HORARIOS_REPOSITORY)
    private readonly horarios: HorariosRepository,
  ) {}

  listar(): Promise<HorarioTurno[]> {
    return this.horarios.listar();
  }

  async substituirTurno(
    turno: Turno,
    aulas: NovaAulaDoTurno[],
  ): Promise<HorarioTurno[]> {
    const erro = validarAulasDoTurno(aulas);
    if (erro) {
      throw new BadRequestException(erro);
    }
    await this.horarios.substituirTurno(turno, aulas);
    return this.horarios.listar();
  }
}
