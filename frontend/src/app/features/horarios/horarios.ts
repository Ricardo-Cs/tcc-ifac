import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideClock, lucidePlus, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HorariosApi } from '../../core/api/horarios-api';
import { mensagemErro } from '../../core/api/erro-http';
import { HorarioTurno, NovaAulaDoTurno, Turno } from '../../core/models/academico.models';
import { ToastService } from '../../core/toast';

const ROTULO_TURNO: Record<Turno, string> = {
  MANHA: 'Manhã',
  TARDE: 'Tarde',
  NOITE: 'Noite',
};

const DURACAO_PADRAO = 50;

const somarMinutos = (hora: string, minutos: number): string => {
  const [h, m] = hora.split(':').map(Number);
  const total = Math.min(h * 60 + m + minutos, 23 * 60 + 59);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

interface EdicaoTurno {
  turno: Turno;
  original: NovaAulaDoTurno[];
  aulas: NovaAulaDoTurno[];
  salvando: boolean;
  erro: string | null;
}

const paraEdicao = (h: HorarioTurno): EdicaoTurno => {
  const aulas = h.aulas.map((a) => ({ horaInicio: a.horaInicio, horaFim: a.horaFim }));
  return {
    turno: h.turno,
    original: aulas,
    aulas: aulas.map((a) => ({ ...a })),
    salvando: false,
    erro: null,
  };
};

@Component({
  selector: 'app-horarios',
  imports: [FormsModule, NgIcon, HlmButton, HlmInput],
  providers: [provideIcons({ lucideClock, lucidePlus, lucideX })],
  templateUrl: './horarios.html',
})
export class HorariosComponent {
  private readonly api = inject(HorariosApi);
  private readonly toast = inject(ToastService);

  readonly turnos = signal<EdicaoTurno[]>([]);
  readonly carregando = signal(true);

  readonly rotuloTurno = (turno: Turno): string => ROTULO_TURNO[turno];

  constructor() {
    this.api.listar().subscribe({
      next: (horarios) => {
        this.turnos.set(horarios.map(paraEdicao));
        this.carregando.set(false);
      },
      error: (err) => {
        this.carregando.set(false);
        this.toast.erro('Falha ao carregar horários', mensagemErro(err, 'Tente novamente.'));
      },
    });
  }

  alterado(t: EdicaoTurno): boolean {
    return JSON.stringify(t.aulas) !== JSON.stringify(t.original);
  }

  private atualizarTurno(turno: Turno, mudar: (t: EdicaoTurno) => EdicaoTurno): void {
    this.turnos.update((lista) => lista.map((t) => (t.turno === turno ? mudar(t) : t)));
  }

  atualizarAula(turno: Turno, indice: number, campo: keyof NovaAulaDoTurno, valor: string): void {
    this.atualizarTurno(turno, (t) => ({
      ...t,
      erro: null,
      aulas: t.aulas.map((a, i) => (i === indice ? { ...a, [campo]: valor } : a)),
    }));
  }

  adicionarAula(turno: Turno): void {
    this.atualizarTurno(turno, (t) => {
      const ultima = t.aulas.at(-1);
      const inicio = ultima?.horaFim ?? '07:00';
      return {
        ...t,
        erro: null,
        aulas: [...t.aulas, { horaInicio: inicio, horaFim: somarMinutos(inicio, DURACAO_PADRAO) }],
      };
    });
  }

  removerUltimaAula(turno: Turno): void {
    this.atualizarTurno(turno, (t) => ({ ...t, erro: null, aulas: t.aulas.slice(0, -1) }));
  }

  descartar(turno: Turno): void {
    this.atualizarTurno(turno, (t) => ({
      ...t,
      erro: null,
      aulas: t.original.map((a) => ({ ...a })),
    }));
  }

  salvar(turno: Turno): void {
    const alvo = this.turnos().find((t) => t.turno === turno);
    if (!alvo) return;
    this.atualizarTurno(turno, (t) => ({ ...t, salvando: true, erro: null }));
    this.api.substituirTurno(turno, alvo.aulas).subscribe({
      next: (horarios) => {
        const atualizado = horarios.find((h) => h.turno === turno);
        if (atualizado) this.atualizarTurno(turno, () => paraEdicao(atualizado));
        this.toast.sucesso('Horários salvos', ROTULO_TURNO[turno]);
      },
      error: (err) => {
        this.atualizarTurno(turno, (t) => ({
          ...t,
          salvando: false,
          erro: mensagemErro(err, 'Não foi possível salvar os horários.'),
        }));
      },
    });
  }
}
