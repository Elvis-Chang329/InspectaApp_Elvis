import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject, Observable, tap, from, switchMap, map, catchError, of, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginResponse, UsuarioPerfil } from '../models/inspeccion.models';

const TOKEN_KEY = 'inspecta_auth_token';
const USER_KEY = 'inspecta_auth_user';
const LOGIN_TIMEOUT_MS = 10_000;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly usuarioSubject = new BehaviorSubject<UsuarioPerfil | null>(null);
  readonly usuario$ = this.usuarioSubject.asObservable();

  constructor(private readonly http: HttpClient) {
    this.cargarSesionInicial();
  }

  private async cargarSesionInicial(): Promise<void> {
    const { value: userJson } = await Preferences.get({ key: USER_KEY });
    if (userJson) {
      try {
        this.usuarioSubject.next(JSON.parse(userJson));
      } catch {
        this.usuarioSubject.next(null);
      }
    }
  }

  login(correo: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(
        `${environment.apiUrl}/auth/login`,
        { correo, password },
        { timeout: LOGIN_TIMEOUT_MS }
      )
      .pipe(
      switchMap((res) =>
        from(
          Promise.all([
            Preferences.set({ key: TOKEN_KEY, value: res.token }),
            Preferences.set({ key: USER_KEY, value: JSON.stringify(res.usuario) }),
          ])
        ).pipe(
          tap(() => this.usuarioSubject.next(res.usuario)),
          map(() => res)
        )
      ),
      timeout({ first: LOGIN_TIMEOUT_MS })
      );
  }

  getToken(): Observable<string | null> {
    return from(Preferences.get({ key: TOKEN_KEY })).pipe(map((res) => res.value));
  }

  isAuthenticated(): Observable<boolean> {
    return this.getToken().pipe(
      map((token) => Boolean(token)),
      catchError(() => of(false))
    );
  }

  setUsuarioActual(usuario: UsuarioPerfil): Observable<void> {
    return from(Preferences.set({ key: USER_KEY, value: JSON.stringify(usuario) })).pipe(
      tap(() => this.usuarioSubject.next(usuario)),
      map(() => void 0)
    );
  }

  getUsuarioActual(): UsuarioPerfil | null {
    return this.usuarioSubject.value;
  }

  logout(): Observable<void> {
    return from(Promise.all([Preferences.remove({ key: TOKEN_KEY }), Preferences.remove({ key: USER_KEY })])).pipe(
      tap(() => this.usuarioSubject.next(null)),
      map(() => void 0)
    );
  }
}
