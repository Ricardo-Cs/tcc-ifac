import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { HorariosService } from '@application/academico/horarios.service';
import { PapelUsuario } from '@domain/comum/enums';
import { Turno } from '@domain/academico/enums';
import { Papeis } from '@resources/auth/papeis.decorator';
import { HorarioTurnoResponseDto, SubstituirTurnoDto } from './horarios.dto';

@ApiTags('horarios')
@Controller('horarios')
export class HorariosController {
  constructor(private readonly horarios: HorariosService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista as aulas de cada turno do horário de funcionamento.',
  })
  @ApiOkResponse({ type: HorarioTurnoResponseDto, isArray: true })
  async listar(): Promise<HorarioTurnoResponseDto[]> {
    const horarios = await this.horarios.listar();
    return horarios.map((h) => HorarioTurnoResponseDto.fromDomain(h));
  }

  @Put(':turno')
  @Papeis(PapelUsuario.ADMIN)
  @ApiOperation({
    summary:
      'Substitui as aulas de um turno, aplicando os horários a todos os dias.',
  })
  @ApiParam({ name: 'turno', enum: Turno })
  @ApiOkResponse({ type: HorarioTurnoResponseDto, isArray: true })
  @ApiBadRequestResponse({ description: 'Horários inválidos.' })
  @ApiConflictResponse({
    description:
      'Aula removida ainda tem alocações ou restrições de professor.',
  })
  async substituirTurno(
    @Param('turno', new ParseEnumPipe(Turno)) turno: Turno,
    @Body() dto: SubstituirTurnoDto,
  ): Promise<HorarioTurnoResponseDto[]> {
    const horarios = await this.horarios.substituirTurno(turno, dto.aulas);
    return horarios.map((h) => HorarioTurnoResponseDto.fromDomain(h));
  }
}
