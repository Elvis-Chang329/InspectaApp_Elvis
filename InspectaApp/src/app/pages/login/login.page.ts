import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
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
        <ion-title>InspectaApp — Acceso</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-card>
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
                type="password"
                name="password"
                [(ngModel)]="credenciales.password"
                #passwordCtrl="ngModel"
                required
                minlength="4"
                placeholder="••••••••"
              ></ion-input>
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

      <ion-loading [isOpen]="cargando" message="Validando credenciales..."></ion-loading>

      <ion-toast
        [isOpen]="toastAbierto"
        [message]="toastMensaje"
        [color]="toastColor"
        [duration]="2500"
        (didDismiss)="toastAbierto = false"
      ></ion-toast>
    </ion-content>
  `,
  styles: [
    `
      .error-msg {
        padding: 4px 16px 0;
        font-size: 0.8rem;
      }
    `,
  ],
})
export class LoginPage {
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
    private readonly router: Router
  ) {}

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.authService
      .login(this.credenciales.correo.trim(), this.credenciales.password)
      .pipe(finalize(() => (this.cargando = false)))
      .subscribe({
        next: () => {
          this.mostrarToast('Sesión iniciada correctamente.', 'success');
          this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
        },
        error: (err) => {
          const msg = err?.error?.message || 'No se pudo iniciar sesión. Verifica tus datos o conexión.';
          this.mostrarToast(msg, 'danger');
        },
      });
  }

  private mostrarToast(mensaje: string, color: 'success' | 'danger'): void {
    this.toastMensaje = mensaje;
    this.toastColor = color;
    this.toastAbierto = true;
  }
}
