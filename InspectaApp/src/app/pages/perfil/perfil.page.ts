import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { FormsModule } from '@angular/forms';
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
  IonIcon,
  IonText,
  IonLoading,
  IonToast,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { saveOutline, mailOutline, idCardOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { PerfilService } from '../../services/perfil.service';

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
    IonIcon,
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
      <div class="profile-layout">
        <section class="profile-hero">
          <div class="avatar">{{ iniciales }}</div>
          <div class="hero-info">
            <h1>{{ modelo.nombreCompleto || 'Inspector' }}</h1>
            <p class="hero-role">{{ modelo.cargo || 'Inspector de campo' }}</p>
            <div class="hero-badges">
              <span class="badge" *ngIf="correo">
                <ion-icon name="mail-outline"></ion-icon>
                {{ correo }}
              </span>
              <span class="badge badge-carne">
                <ion-icon name="id-card-outline"></ion-icon>
                Carné · {{ carneUltimos4 }}
              </span>
            </div>
          </div>
        </section>

        <section class="form-card">
          <span class="section-eyebrow">DATOS DEL INSPECTOR</span>
          <form #perfilForm="ngForm" (ngSubmit)="guardarPerfil(perfilForm)" novalidate>
            <ion-item lines="full" class="field-item">
              <ion-input
                label="Nombre completo"
                labelPlacement="stacked"
                type="text"
                name="nombreCompleto"
                [(ngModel)]="modelo.nombreCompleto"
                #nombreCtrl="ngModel"
                required
                minlength="3"
                placeholder="Ej. Elvis Joel Chang Salazar"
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

            <ion-item lines="full" class="field-item">
              <ion-input
                label="Teléfono"
                labelPlacement="stacked"
                type="tel"
                name="telefono"
                [(ngModel)]="modelo.telefono"
                #telefonoCtrl="ngModel"
                required
                pattern="^[0-9+\\-\\s]{7,15}$"
                placeholder="Ej. 5555-4321"
              ></ion-input>
            </ion-item>
            <div class="error-msg" *ngIf="telefonoCtrl.invalid && (telefonoCtrl.touched || telefonoCtrl.dirty)">
              <ion-text color="danger" *ngIf="telefonoCtrl.errors?.['required']">
                El teléfono es obligatorio.
              </ion-text>
              <ion-text color="danger" *ngIf="telefonoCtrl.errors?.['pattern']">
                Ingresa un número de teléfono válido (7 a 15 dígitos).
              </ion-text>
            </div>

            <ion-item lines="full" class="field-item">
              <ion-input
                label="Cargo"
                labelPlacement="stacked"
                type="text"
                name="cargo"
                [(ngModel)]="modelo.cargo"
                #cargoCtrl="ngModel"
                required
                placeholder="Ej. Inspector de Seguridad"
              ></ion-input>
            </ion-item>
            <div class="error-msg" *ngIf="cargoCtrl.invalid && (cargoCtrl.touched || cargoCtrl.dirty)">
              <ion-text color="danger">El cargo es obligatorio.</ion-text>
            </div>

            <ion-item lines="none" class="field-item">
              <ion-input
                label="Zona asignada"
                labelPlacement="stacked"
                type="text"
                name="zonaAsignada"
                [(ngModel)]="modelo.zonaAsignada"
                #zonaCtrl="ngModel"
                required
                placeholder="Ej. Zona Central / Planta Norte"
              ></ion-input>
            </ion-item>
            <div class="error-msg" *ngIf="zonaCtrl.invalid && (zonaCtrl.touched || zonaCtrl.dirty)">
              <ion-text color="danger">La zona asignada es obligatoria.</ion-text>
            </div>

            <p class="form-hint" *ngIf="perfilForm.invalid">
              Completa todos los campos obligatorios (incluida la zona asignada) para guardar cambios.
            </p>

            <ion-button
              expand="block"
              type="submit"
              color="primary"
              class="save-btn"
              [disabled]="perfilForm.invalid || guardando"
            >
              <ion-icon slot="start" name="save-outline"></ion-icon>
              Guardar cambios
            </ion-button>
          </form>
        </section>
      </div>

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
      .profile-layout {
        display: grid;
        gap: 14px;
        max-width: 520px;
        margin: 0 auto;
      }
      .profile-hero {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px 16px;
        border-radius: 18px;
        background: linear-gradient(135deg, #164e63 0%, #0e3a4d 100%);
        color: #ffffff;
        box-shadow: 0 10px 24px rgb(22 78 99 / 22%);
      }
      .avatar {
        flex: 0 0 56px;
        width: 56px;
        height: 56px;
        border-radius: 16px;
        background: rgb(255 255 255 / 16%);
        border: 1px solid rgb(255 255 255 / 26%);
        display: grid;
        place-items: center;
        font-size: 1.3rem;
        font-weight: 800;
        letter-spacing: 0.03em;
      }
      .hero-info {
        min-width: 0;
        flex: 1;
      }
      .hero-info h1 {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 800;
        color: #ffffff;
      }
      .hero-role {
        margin: 2px 0 8px;
        font-size: 0.84rem;
        color: rgb(255 255 255 / 80%);
      }
      .hero-badges {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 8px;
        border-radius: 999px;
        background: rgb(255 255 255 / 14%);
        font-size: 0.72rem;
        font-weight: 600;
        color: #ffffff;
      }
      .form-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 18px;
        padding: 14px 16px 18px;
        box-shadow: 0 6px 20px rgb(15 23 42 / 5%);
      }
      .section-eyebrow {
        display: block;
        margin-bottom: 6px;
        font-size: 0.7rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        color: var(--ion-color-primary);
      }
      .field-item {
        --padding-start: 0;
        --inner-padding-end: 0;
        --background: transparent;
      }
      .error-msg {
        padding: 4px 2px 2px;
        font-size: 0.78rem;
      }
      .form-hint {
        margin: 12px 2px 0;
        font-size: 0.78rem;
        color: #64748b;
        line-height: 1.4;
      }
      .save-btn {
        --min-height: 48px;
        margin-top: 16px;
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

  correo = '';
  carneUltimos4 = environment.carneUltimos4;

  guardando = false;
  cargando = true;
  toastAbierto = false;
  toastMensaje = '';
  toastColor: 'success' | 'danger' = 'danger';

  constructor(
    private readonly perfilService: PerfilService,
    private readonly authService: AuthService,
    private readonly cdr: ChangeDetectorRef,
  ) {
    addIcons({ saveOutline, mailOutline, idCardOutline });
  }

  get iniciales(): string {
    const partes = this.modelo.nombreCompleto.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return 'IN';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }

  ngOnInit(): void {
    const actual = this.authService.getUsuarioActual();
    if (actual) {
      this.correo = actual.correo || '';
      this.carneUltimos4 = actual.carneUltimos4 || environment.carneUltimos4;
      this.modelo = {
        nombreCompleto: actual.nombreCompleto || '',
        telefono: actual.telefono || '',
        cargo: actual.cargo || '',
        zonaAsignada: actual.zonaAsignada || '',
      };
    }

    this.perfilService
      .obtenerPerfil()
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (perfil) => {
          this.correo = perfil.correo || this.correo;
          this.carneUltimos4 = perfil.carneUltimos4 || this.carneUltimos4;
          this.modelo = {
            nombreCompleto: perfil.nombreCompleto || '',
            telefono: perfil.telefono || '',
            cargo: perfil.cargo || '',
            zonaAsignada: perfil.zonaAsignada || '',
          };
          this.cdr.markForCheck();
        },
        error: () => {
          this.toastMensaje = 'No se pudo cargar el perfil desde el servidor.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
          this.cdr.markForCheck();
        },
      });
  }

  guardarPerfil(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.guardando = true;
    this.cdr.markForCheck();
    this.perfilService
      .actualizarPerfil({
        nombreCompleto: this.modelo.nombreCompleto.trim(),
        telefono: this.modelo.telefono.trim(),
        cargo: this.modelo.cargo.trim(),
        zonaAsignada: this.modelo.zonaAsignada.trim(),
      })
      .pipe(
        finalize(() => {
          this.guardando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.guardando = false;
          this.toastMensaje = 'Perfil actualizado correctamente.';
          this.toastColor = 'success';
          this.toastAbierto = true;
          this.cdr.markForCheck();
        },
        error: () => {
          this.guardando = false;
          this.toastMensaje = 'No se pudo actualizar el perfil.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
          this.cdr.markForCheck();
        },
      });
  }
}
