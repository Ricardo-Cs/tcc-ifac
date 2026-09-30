import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LimiteDaOfertaError } from '@domain/grade-horaria/limites-da-oferta';
import {
  ALOCACOES_REPOSITORY,
  AlocacaoAlterada,
  MoverAlocacaoInput,
} from '@domain/grade-horaria/ports';
import type {
  AlocacoesRepository,
  CriarAlocacaoInput,
} from '@domain/grade-horaria/ports';
import { PeriodoEditavelGuard } from './periodo-editavel.guard';

export type NovaAlocacao = Omit<CriarAlocacaoInput, 'criadoPorId'>;

@Injectable()
export class AlterarAlocacaoUseCase {
  constructor(
    @Inject(ALOCACOES_REPOSITORY)
    private readonly alocacoes: AlocacoesRepository,
    private readonly periodoEditavel: PeriodoEditavelGuard,
  ) {}

  async criar(
    comando: NovaAlocacao,
    criadoPorId: string,
  ): Promise<AlocacaoAlterada> {
    const oferta = await this.alocacoes.ofertaParaAlocacao(comando.ofertaId);
    if (!oferta) {
      throw new NotFoundException(`Oferta ${comando.ofertaId} não encontrada.`);
    }
    await this.periodoEditavel.garantir(oferta.periodoLetivoId);

    const salaId =
      comando.salaId === undefined ? oferta.salaPadraoId : comando.salaId;

    return traduzirLimite(() =>
      this.alocacoes.criar({ ...comando, salaId, criadoPorId }),
    );
  }

  async mover(
    id: string,
    input: MoverAlocacaoInput,
  ): Promise<AlocacaoAlterada> {
    await this.garantirCorrente(id);
    return traduzirLimite(() => this.alocacoes.mover(id, input));
  }

  async remover(id: string, versaoBase?: number): Promise<AlocacaoAlterada> {
    await this.garantirCorrente(id);
    return this.alocacoes.remover(id, versaoBase);
  }

  async limpar(periodoLetivoId: string, turmaIds: string[]): Promise<number> {
    await this.periodoEditavel.garantir(periodoLetivoId);
    return this.alocacoes.limpar(periodoLetivoId, turmaIds);
  }

  private async garantirCorrente(id: string): Promise<void> {
    const periodoId = await this.alocacoes.periodoDaAlocacao(id);
    if (!periodoId) {
      throw new NotFoundException(`Alocação ${id} não encontrada.`);
    }
    await this.periodoEditavel.garantir(periodoId);
  }
}

/** Traduz a recusa por limite da oferta (RN01) para `409 Conflict`. */
async function traduzirLimite<T>(escrita: () => Promise<T>): Promise<T> {
  try {
    return await escrita();
  } catch (erro) {
    if (erro instanceof LimiteDaOfertaError) {
      throw new ConflictException(erro.message);
    }
    throw erro;
  }
}
