import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { RegimeOferta } from '@domain/academico/enums';
import {
  Oferta,
  ProfessorDaOferta,
  SalaDaOferta,
} from '@domain/academico/oferta';

export class ProfessorOfertaDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  professorId: string;

  @ApiProperty({
    example: 100,
    description:
      'Percentual de carga na oferta; a soma dos vínculos deve dar 100.',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(100)
  proporcaoCarga: number;
}

export class CriarOfertaDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  turmaId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  disciplinaId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  periodoLetivoId: string;

  @ApiProperty({
    example: 2,
    description: 'Slots que a oferta ocupa por semana.',
  })
  @IsInt()
  @Min(1)
  aulasSemana: number;

  @ApiPropertyOptional({
    type: [String],
    format: 'uuid',
    description:
      'Salas previstas para a oferta (ex.: a sala comum da turma + um laboratório). ' +
      'A sala específica (laboratório, quadra ou auditório) pré-preenche cada aula ' +
      'nova na grade; a comum entra quando é a única. Lista vazia = sem sala.',
  })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  salaIds?: string[];

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  observacoes?: string | null;

  @ApiProperty({ type: [ProfessorOfertaDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ProfessorOfertaDto)
  professores: ProfessorOfertaDto[];
}

export class AtualizarOfertaDto extends PartialType(CriarOfertaDto) {}

export class SalaDaOfertaDto {
  @ApiProperty({ format: 'uuid' })
  salaId: string;

  @ApiProperty()
  salaNome: string;
}

export class ProfessorDaOfertaDto {
  @ApiProperty({ format: 'uuid' })
  professorId: string;

  @ApiProperty()
  professorNome: string;

  @ApiProperty()
  proporcaoCarga: number;
}

export class OfertaResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  turmaId: string;

  @ApiProperty()
  turmaNome: string;

  @ApiProperty()
  cursoSigla: string;

  @ApiProperty()
  cursoNome: string;

  @ApiProperty({ format: 'uuid' })
  disciplinaId: string;

  @ApiProperty()
  disciplinaCodigo: string;

  @ApiProperty()
  disciplinaNome: string;

  @ApiProperty({ format: 'uuid' })
  periodoLetivoId: string;

  @ApiProperty()
  periodoCodigo: string;

  @ApiProperty({ enum: RegimeOferta })
  regime: RegimeOferta;

  @ApiProperty()
  aulasSemana: number;

  @ApiProperty({ type: [SalaDaOfertaDto] })
  salas: SalaDaOfertaDto[];

  @ApiProperty({ nullable: true, type: String })
  observacoes: string | null;

  @ApiProperty({ type: [ProfessorDaOfertaDto] })
  professores: ProfessorDaOfertaDto[];

  static fromDomain(oferta: Oferta): OfertaResponseDto {
    const dto = new OfertaResponseDto();
    dto.id = oferta.id;
    dto.turmaId = oferta.turmaId;
    dto.turmaNome = oferta.turmaNome;
    dto.cursoSigla = oferta.cursoSigla;
    dto.cursoNome = oferta.cursoNome;
    dto.disciplinaId = oferta.disciplinaId;
    dto.disciplinaCodigo = oferta.disciplinaCodigo;
    dto.disciplinaNome = oferta.disciplinaNome;
    dto.periodoLetivoId = oferta.periodoLetivoId;
    dto.periodoCodigo = oferta.periodoCodigo;
    dto.regime = oferta.regime;
    dto.aulasSemana = oferta.aulasSemana;
    dto.salas = oferta.salas.map((s) => salaReferida(s));
    dto.observacoes = oferta.observacoes;
    dto.professores = oferta.professores.map((p) => proReferido(p));
    return dto;
  }
}

function salaReferida(s: SalaDaOferta): SalaDaOfertaDto {
  const dto = new SalaDaOfertaDto();
  dto.salaId = s.salaId;
  dto.salaNome = s.salaNome;
  return dto;
}

function proReferido(p: ProfessorDaOferta): ProfessorDaOfertaDto {
  const dto = new ProfessorDaOfertaDto();
  dto.professorId = p.professorId;
  dto.professorNome = p.professorNome;
  dto.proporcaoCarga = p.proporcaoCarga;
  return dto;
}
