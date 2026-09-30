import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Turno } from '@domain/academico/enums';
import { AulaDoTurno, HorarioTurno } from '@domain/academico/horario';

export class NovaAulaDoTurnoDto {
  @ApiProperty({ example: '07:00' })
  @IsString()
  horaInicio: string;

  @ApiProperty({ example: '07:50' })
  @IsString()
  horaFim: string;
}

export class SubstituirTurnoDto {
  @ApiProperty({ type: NovaAulaDoTurnoDto, isArray: true })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NovaAulaDoTurnoDto)
  aulas: NovaAulaDoTurnoDto[];
}

export class AulaDoTurnoResponseDto {
  @ApiProperty({ example: 1 })
  ordem: number;

  @ApiProperty({ example: '07:00' })
  horaInicio: string;

  @ApiProperty({ example: '07:50' })
  horaFim: string;

  static fromDomain(aula: AulaDoTurno): AulaDoTurnoResponseDto {
    const dto = new AulaDoTurnoResponseDto();
    dto.ordem = aula.ordem;
    dto.horaInicio = aula.horaInicio;
    dto.horaFim = aula.horaFim;
    return dto;
  }
}

export class HorarioTurnoResponseDto {
  @ApiProperty({ enum: Turno })
  turno: Turno;

  @ApiProperty({ type: AulaDoTurnoResponseDto, isArray: true })
  aulas: AulaDoTurnoResponseDto[];

  static fromDomain(horario: HorarioTurno): HorarioTurnoResponseDto {
    const dto = new HorarioTurnoResponseDto();
    dto.turno = horario.turno;
    dto.aulas = horario.aulas.map((a) => AulaDoTurnoResponseDto.fromDomain(a));
    return dto;
  }
}
