import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { GradeApi } from '../api/grade-api';
import { Sessao } from '../auth/sessao';
import { Periodo } from '../models/grade.models';

export const PARAM_PERIODO = 'periodo';

@Injectable({ providedIn: 'root' })
export class PeriodoState {
  private readonly api = inject(GradeApi);
  private readonly router = inject(Router);
  private readonly sessao = inject(Sessao);

  private readonly _periodos = signal<Periodo[]>([]);
  readonly periodos = this._periodos.asReadonly();

  private readonly _carregado = signal(false);
  readonly carregado = this._carregado.asReadonly();

  constructor() {
    effect(() => {
      if (this.sessao.token()) untracked(() => this.recarregar());
    });
  }

  recarregar(): void {
    this.api.periodos().subscribe({
      next: (periodos) => {
        this._periodos.set(periodos);
        this._carregado.set(true);
      },
      error: () => {},
    });
  }

  atualizarPeriodo(periodo: Periodo): void {
    this._periodos.update((lista) => lista.map((p) => (p.id === periodo.id ? periodo : p)));
  }

  readonly corrente = computed(() => this.periodos().find((p) => p.ativo) ?? null);

  private readonly codigoNaUrl = toSignal(
    this.router.routerState.root.queryParamMap.pipe(map((p) => p.get(PARAM_PERIODO))),
    { initialValue: this.router.routerState.snapshot.root.queryParamMap.get(PARAM_PERIODO) },
  );

  readonly selecionado = computed<Periodo | null>(() => {
    const codigo = this.codigoNaUrl();
    const lista = this.periodos();
    return (codigo ? lista.find((p) => p.codigo === codigo) : null) ?? this.corrente();
  });

  readonly editavel = computed(() => {
    const foco = this.selecionado();
    return !!foco && foco.id === this.corrente()?.id;
  });

  selecionar(codigo: string): void {
    const ehCorrente = codigo === this.corrente()?.codigo;
    this.router.navigate([], {
      queryParams: { [PARAM_PERIODO]: ehCorrente ? null : codigo },
      queryParamsHandling: 'merge',
    });
  }
}
