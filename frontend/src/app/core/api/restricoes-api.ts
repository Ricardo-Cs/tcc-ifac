import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from './api-base';
import { CriarRestricaoProfessor, RestricaoProfessor } from '../models/disponibilidade.models';

@Injectable({ providedIn: 'root' })
export class RestricoesApi {
  private readonly http = inject(HttpClient);

  listarRestricoes(periodoLetivoId: string): Observable<RestricaoProfessor[]> {
    const params = new HttpParams().set('periodoLetivoId', periodoLetivoId);
    return this.http.get<RestricaoProfessor[]>(`${API_BASE}/restricoes-professor`, { params });
  }

  criarRestricao(dados: CriarRestricaoProfessor): Observable<RestricaoProfessor> {
    return this.http.post<RestricaoProfessor>(`${API_BASE}/restricoes-professor`, dados);
  }

  removerRestricao(id: string): Observable<void> {
    return this.http.delete<void>(`${API_BASE}/restricoes-professor/${id}`);
  }
}
