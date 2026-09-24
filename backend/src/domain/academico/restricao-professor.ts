export interface RestricaoProfessor {
  id: string;
  professorId: string;
  professorNome: string;
  slotHorarioId: string;
  slotHorarioCodigo: string;
  periodoLetivoId: string;
  motivo: string | null;
  amparoLegal: boolean;
}

export interface CriarRestricaoProfessorInput {
  professorId: string;
  slotHorarioId: string;
  periodoLetivoId: string;
  motivo?: string | null;
  amparoLegal?: boolean;
}

export const RESTRICOES_PROFESSOR_REPOSITORY = Symbol(
  'RESTRICOES_PROFESSOR_REPOSITORY',
);
export interface RestricoesProfessorRepository {
  listar(periodoLetivoId?: string): Promise<RestricaoProfessor[]>;
  criar(input: CriarRestricaoProfessorInput): Promise<RestricaoProfessor>;
  remover(id: string): Promise<boolean>;
}
