import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstadoInspeccion, Inspeccion, TipoInspeccion } from '../models/inspeccion.models';

@Injectable({
  providedIn: 'root',
})
export class InspeccionesService {
  constructor(private readonly http: HttpClient) {}

  obtenerTiposInspeccion(): Observable<TipoInspeccion[]> {
    return this.http.get<TipoInspeccion[]>(`${environment.apiUrl}/tipos-inspeccion`);
  }

  listarInspecciones(estado?: EstadoInspeccion | 'Todas'): Observable<Inspeccion[]> {
    let params = new HttpParams();
    if (estado && estado !== 'Todas') {
      params = params.set('estado', estado);
    }
    return this.http.get<Inspeccion[]>(`${environment.apiUrl}/inspecciones`, { params });
  }

  obtenerPorId(id: number | string): Observable<Inspeccion> {
    return this.http.get<Inspeccion>(`${environment.apiUrl}/inspecciones/${id}`);
  }

  crearInspeccion(formData: FormData): Observable<Inspeccion> {
    return this.http.post<Inspeccion>(`${environment.apiUrl}/inspecciones`, formData);
  }

  eliminarInspeccion(id: number | string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/inspecciones/${id}`);
  }
}
