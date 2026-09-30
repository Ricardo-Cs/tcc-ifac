import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from './api-base';
import { HorarioTurno, NovaAulaDoTurno, Turno } from '../models/academico.models';

@Injectable({ providedIn: 'root' })
export class HorariosApi {
  private readonly http = inject(HttpClient);

  listar(): Observable<HorarioTurno[]> {
    return this.http.get<HorarioTurno[]>(`${API_BASE}/horarios`);
  }

  substituirTurno(turno: Turno, aulas: NovaAulaDoTurno[]): Observable<HorarioTurno[]> {
    return this.http.put<HorarioTurno[]>(`${API_BASE}/horarios/${turno}`, { aulas });
  }
}
