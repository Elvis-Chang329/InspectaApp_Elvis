import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonLoading,
  IonToast,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonText,
    IonLoading,
    IonToast,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Acceso seguro</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding login-content">
      <main class="login-layout">
        <header class="brand-header">
          <div class="brand-mark" aria-hidden="true">I</div>
          <p class="brand-eyebrow">INSPECCIÓN · EVIDENCIA · SEGURIDAD</p>
          <h1>InspectaApp</h1>
          <p>Registra hallazgos y da seguimiento a cada visita desde campo.</p>
        </header>

        <ion-card class="login-card">
          <ion-card-header>
            <ion-card-title>Iniciar sesión</ion-card-title>
            <ion-card-subtitle>Ingresa con tus credenciales de inspector</ion-card-subtitle>
          </ion-card-header>

          <ion-card-content>
            <form #loginForm="ngForm" (ngSubmit)="onSubmit(loginForm)" novalidate>
              <ion-item lines="full">
                <ion-input
                  label="Correo electrónico"
                  labelPlacement="stacked"
                  type="email"
                  name="correo"
                  [(ngModel)]="credenciales.correo"
                  #correoCtrl="ngModel"
                  required
                  email
                  placeholder="inspector@dominio.com"
                ></ion-input>
              </ion-item>
              <div class="error-msg" *ngIf="correoCtrl.invalid && (correoCtrl.touched || correoCtrl.dirty)">
                <ion-text color="danger" *ngIf="correoCtrl.errors?.['required']">
                  El correo electrónico es obligatorio.
                </ion-text>
                <ion-text color="danger" *ngIf="correoCtrl.errors?.['email']">
                  Ingresa un correo electrónico válido.
                </ion-text>
              </div>

              <ion-item lines="full" class="ion-margin-top">
                <ion-input
                  label="Contraseña"
                  labelPlacement="stacked"
                  [type]="mostrarPassword ? 'text' : 'password'"
                  name="password"
                  [(ngModel)]="credenciales.password"
                  #passwordCtrl="ngModel"
                  required
                  minlength="4"
                  placeholder="••••••••"
                ></ion-input>
                <ion-button
                  slot="end"
                  type="button"
                  fill="clear"
                  size="small"
                  class="password-visibility"
                  [attr.aria-label]="mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  (click)="mostrarPassword = !mostrarPassword"
                >
                  {{ mostrarPassword ? 'Ocultar' : 'Mostrar' }}
                </ion-button>
              </ion-item>
              <div class="error-msg" *ngIf="passwordCtrl.invalid && (passwordCtrl.touched || passwordCtrl.dirty)">
                <ion-text color="danger" *ngIf="passwordCtrl.errors?.['required']">
                  La contraseña es obligatoria.
                </ion-text>
                <ion-text color="danger" *ngIf="passwordCtrl.errors?.['minlength']">
                  La contraseña debe tener al menos 4 caracteres.
                </ion-text>
              </div>

              <ion-button
                expand="block"
                type="submit"
                color="primary"
                class="ion-margin-top"
                [disabled]="loginForm.invalid || cargando"
              >
                Ingresar
              </ion-button>
            </form>
          </ion-card-content>
        </ion-card>
      </main>

      <ion-loading
        [isOpen]="cargando"
        message="Validando credenciales..."
        (didDismiss)="cargando = false"
      ></ion-loading>

      <ion-toast
        [isOpen]="toastAbierto"
        [message]="toastMensaje"
        [color]="toastColor"
        [duration]="5000"
        (didDismiss)="toastAbierto = false"
      ></ion-toast>
    </ion-content>
  `,
  styles: [
    `
      .login-content {
        --background: linear-gradient(160deg, #e8f1f4 0%, #f3f6f8 48%, #f3f6f8 100%);
      }
      .login-layout {
        width: min(100%, 460px);
        margin: 0 auto;
        padding-top: clamp(24px, 8vh, 72px);
      }
      .brand-header {
        padding: 8px 20px 24px;
        text-align: center;
      }
      .brand-mark {
        display: grid;
        width: 58px;
        height: 58px;
        margin: 0 auto 16px;
        place-items: center;
        border-radius: 18px;
        background: var(--ion-color-primary);
        box-shadow: 0 10px 24px rgb(22 78 99 / 24%);
        color: #fff;
        font-size: 1.8rem;
        font-weight: 800;
      }
      .brand-eyebrow {
        margin: 0 0 8px;
        color: var(--ion-color-primary);
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.14em;
      }
      .brand-header h1 {
        margin: 0;
        color: #142b39;
        font-size: 2rem;
        font-weight: 750;
        letter-spacing: -0.04em;
      }
      .brand-header > p:last-child {
        max-width: 320px;
        margin: 10px auto 0;
        color: #667783;
        line-height: 1.5;
      }
      .login-card {
        --background: #ffffff;
        --color: #162635;
        margin: 0;
        padding: 8px 4px;
      }
      .login-card ion-item {
        --padding-start: 0;
        --inner-padding-end: 0;
        --background: transparent;
      }
      ion-card-title {
        font-size: 1.35rem;
        font-weight: 700;
        color: #162635;
      }
      .error-msg {
        padding: 4px 2px 0;
        font-size: 0.8rem;
      }
      .password-visibility {
        --padding-start: 6px;
        --padding-end: 6px;
        font-size: 0.8rem;
      }
    `,
  ],
})
export class LoginPage {
  mostrarPassword = false;

  credenciales = {
    correo: '',
    password: '',
  };

  cargando = false;
  toastAbierto = false;
  toastMensaje = '';
  toastColor: 'success' | 'danger' = 'danger';

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();
    this.authService
      .login(this.credenciales.correo.trim(), this.credenciales.password)
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.cargando = false;
          this.mostrarToast('Sesión iniciada correctamente.', 'success');
          this.cdr.detectChanges();
          this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
        },
        error: (err) => {
          this.cargando = false;
          const msg =
            err?.name === 'TimeoutError' || err?.status === 0
              ? 'El servidor no respondió en 10 segundos. Revisa la conexión o el backend e inténtalo de nuevo.'
              : err?.error?.message || 'No se pudo iniciar sesión. Verifica tus datos o conexión.';
          this.mostrarToast(msg, 'danger');
        },
      });
  }

  private mostrarToast(mensaje: string, color: 'success' | 'danger'): void {
    this.toastMensaje = mensaje;
    this.toastColor = color;
    this.toastAbierto = true;
    this.cdr.markForCheck();
  }
}
