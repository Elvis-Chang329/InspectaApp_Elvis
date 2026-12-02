import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { UsuarioPerfil } from '../models/inspeccion.models';
import { AuthService } from './auth.service';

export interface ActualizarPerfilPayload {
  nombreCompleto: string;
  telefono: string;
  cargo: string;
  zonaAsignada: string;
}

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  constructor(
    private readonly http: HttpClient,
    private readonly authService: AuthService
  ) {}

  obtenerPerfil(): Observable<UsuarioPerfil> {
    return this.http
      .get<UsuarioPerfil>(`${environment.apiUrl}/perfil`)
      .pipe(tap((perfil) => this.authService.setUsuarioActual(perfil).subscribe()));
  }

  actualizarPerfil(payload: ActualizarPerfilPayload): Observable<UsuarioPerfil> {
    return this.http
      .put<UsuarioPerfil>(`${environment.apiUrl}/perfil`, payload)
      .pipe(tap((perfilActualizado) => this.authService.setUsuarioActual(perfilActualizado).subscribe()));
  }
}
