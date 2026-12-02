import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonLoading,
  IonToast,
} from '@ionic/angular';
import { PerfilService } from '../../services/perfil.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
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
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/inspecciones"></ion-back-button>
        </ion-buttons>
        <ion-title>Perfil del inspector</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form #perfilForm="ngForm" (ngSubmit)="guardarPerfil(perfilForm)" novalidate>
        <ion-item lines="full">
          <ion-input
            label="Nombre completo"
            labelPlacement="stacked"
            type="text"
            name="nombreCompleto"
            [(ngModel)]="modelo.nombreCompleto"
            #nombreCtrl="ngModel"
            required
            minlength="3"
          ></ion-input>
        </ion-item>
        <div class="error-msg" *ngIf="nombreCtrl.invalid && (nombreCtrl.touched || nombreCtrl.dirty)">
          <ion-text color="danger" *ngIf="nombreCtrl.errors?.['required']">
            El nombre completo es obligatorio.
          </ion-text>
          <ion-text color="danger" *ngIf="nombreCtrl.errors?.['minlength']">
            Ingresa al menos 3 caracteres.
          </ion-text>
        </div>

        <ion-item lines="full" class="ion-margin-top">
          <ion-input
            label="Teléfono"
            labelPlacement="stacked"
            type="tel"
            name="telefono"
            [(ngModel)]="modelo.telefono"
            #telefonoCtrl="ngModel"
            required
            pattern="^[0-9+\\-\\s]{7,15}$"
          ></ion-input>
        </ion-item>
        <div class="error-msg" *ngIf="telefonoCtrl.invalid && (telefonoCtrl.touched || telefonoCtrl.dirty)">
          <ion-text color="danger" *ngIf="telefonoCtrl.errors?.['required']">
            El teléfono es obligatorio.
          </ion-text>
          <ion-text color="danger" *ngIf="telefonoCtrl.errors?.['pattern']">
            Ingresa un número de teléfono válido.
          </ion-text>
        </div>

        <ion-item lines="full" class="ion-margin-top">
          <ion-input
            label="Cargo"
            labelPlacement="stacked"
            type="text"
            name="cargo"
            [(ngModel)]="modelo.cargo"
            #cargoCtrl="ngModel"
            required
          ></ion-input>
        </ion-item>
        <div class="error-msg" *ngIf="cargoCtrl.invalid && (cargoCtrl.touched || cargoCtrl.dirty)">
          <ion-text color="danger">El cargo es obligatorio.</ion-text>
        </div>

        <ion-item lines="full" class="ion-margin-top">
          <ion-input
            label="Zona asignada"
            labelPlacement="stacked"
            type="text"
            name="zonaAsignada"
            [(ngModel)]="modelo.zonaAsignada"
            #zonaCtrl="ngModel"
            required
          ></ion-input>
        </ion-item>
        <div class="error-msg" *ngIf="zonaCtrl.invalid && (zonaCtrl.touched || zonaCtrl.dirty)">
          <ion-text color="danger">La zona asignada es obligatoria.</ion-text>
        </div>

        <ion-button
          expand="block"
          type="submit"
          color="primary"
          class="ion-margin-top"
          [disabled]="perfilForm.invalid || guardando"
        >
          Guardar cambios
        </ion-button>
      </form>

      <ion-loading
        [isOpen]="cargando || guardando"
        [message]="cargando ? 'Cargando perfil...' : 'Guardando perfil...'"
      ></ion-loading>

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
export class PerfilPage implements OnInit {
  modelo = {
    nombreCompleto: '',
    telefono: '',
    cargo: '',
    zonaAsignada: '',
  };

  guardando = false;
  cargando = true;
  toastAbierto = false;
  toastMensaje = '';
  toastColor: 'success' | 'danger' = 'danger';

  constructor(
    private readonly perfilService: PerfilService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    const actual = this.authService.getUsuarioActual();
    if (actual) {
      this.modelo = {
        nombreCompleto: actual.nombreCompleto || '',
        telefono: actual.telefono || '',
        cargo: actual.cargo || '',
        zonaAsignada: actual.zonaAsignada || '',
      };
    }

    this.perfilService
      .obtenerPerfil()
      .pipe(finalize(() => (this.cargando = false)))
      .subscribe({
        next: (perfil) => {
          this.modelo = {
            nombreCompleto: perfil.nombreCompleto || '',
            telefono: perfil.telefono || '',
            cargo: perfil.cargo || '',
            zonaAsignada: perfil.zonaAsignada || '',
          };
        },
        error: () => {
          this.toastMensaje = 'No se pudo cargar el perfil desde el servidor.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
        },
      });
  }

  guardarPerfil(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.guardando = true;
    this.perfilService
      .actualizarPerfil({
        nombreCompleto: this.modelo.nombreCompleto.trim(),
        telefono: this.modelo.telefono.trim(),
        cargo: this.modelo.cargo.trim(),
        zonaAsignada: this.modelo.zonaAsignada.trim(),
      })
      .pipe(finalize(() => (this.guardando = false)))
      .subscribe({
        next: () => {
          this.toastMensaje = 'Perfil actualizado correctamente.';
          this.toastColor = 'success';
          this.toastAbierto = true;
        },
        error: () => {
          this.toastMensaje = 'No se pudo actualizar el perfil.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
        },
      });
  }
}
