import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonChip,
  IonLabel,
  IonGrid,
  IonRow,
  IonCol,
  IonModal,
  IonSpinner,
  IonAlert,
  IonToast,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline, closeOutline, calendarOutline, cameraOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { FotografiaInspeccion, Inspeccion } from '../../models/inspeccion.models';
import { InspeccionesService } from '../../services/inspecciones.service';

@Component({
  selector: 'app-detalle-inspeccion',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonChip,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonModal,
    IonSpinner,
    IonAlert,
    IonToast,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/inspecciones"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ inspeccion?.codigo || 'Detalle de inspección' }}</ion-title>
        <ion-buttons slot="end" *ngIf="inspeccion">
          <ion-button (click)="confirmarEliminacion()" aria-label="Eliminar inspección">
            <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="estado-centrado" *ngIf="cargando">
        <ion-spinner name="crescent" color="primary"></ion-spinner>
        <p>Cargando detalle...</p>
      </div>

      <ion-card *ngIf="!cargando && inspeccion" class="detalle-card">
        <ion-card-header>
          <div class="fila-chips">
            <ion-chip [color]="inspeccion.estado === 'Conforme' ? 'success' : 'danger'" class="status-chip">
              <ion-label>{{ inspeccion.estado }}</ion-label>
            </ion-chip>
            <ion-chip *ngIf="inspeccion.severidad" [color]="colorSeveridad(inspeccion.severidad)" class="status-chip">
              <ion-label>Severidad: {{ inspeccion.severidad }}</ion-label>
            </ion-chip>
          </div>
          <ion-card-title>{{ inspeccion.sitioEquipo }}</ion-card-title>
          <ion-card-subtitle>
            <span>{{ inspeccion.tipoInspeccionNombre || 'Tipo #' + inspeccion.tipoInspeccionId }}</span>
            <span>·</span>
            <ion-icon name="calendar-outline"></ion-icon>
            <span>{{ inspeccion.fechaInspeccion | date: 'dd/MM/yyyy' : 'UTC' }}</span>
          </ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">Código</span>
              <span class="info-value">{{ inspeccion.codigo }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Requiere seguimiento</span>
              <span class="info-value">{{ inspeccion.requiereSeguimiento ? 'Sí' : 'No' }}</span>
            </div>
            <div class="info-row" *ngIf="inspeccion.requiereSeguimiento && inspeccion.fechaSeguimiento">
              <span class="info-label">Fecha de seguimiento</span>
              <span class="info-value">{{ inspeccion.fechaSeguimiento | date: 'dd/MM/yyyy' : 'UTC' }}</span>
            </div>
          </div>

          <div class="obs-box" *ngIf="inspeccion.observaciones">
            <span class="obs-title">Observaciones</span>
            <p>{{ inspeccion.observaciones }}</p>
          </div>

          <div class="seccion-fotos">
            <div class="fotos-header">
              <strong>
                <ion-icon name="camera-outline"></ion-icon>
                Evidencia fotográfica ({{ inspeccion.fotografias.length || 0 }})
              </strong>
              <span class="fotos-hint">Toca para ampliar</span>
            </div>
            <ion-grid class="ion-no-padding">
              <ion-row>
                <ion-col size="6" *ngFor="let foto of inspeccion.fotografias" class="foto-col">
                  <img class="miniatura" [src]="foto.url" alt="Evidencia de inspección" (click)="abrirFoto(foto)" />
                </ion-col>
              </ion-row>
            </ion-grid>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-modal [isOpen]="Boolean(fotoSeleccionada)" (didDismiss)="fotoSeleccionada = null">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>Evidencia fotográfica</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="fotoSeleccionada = null">
                  <ion-icon slot="icon-only" name="close-outline"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>
          <ion-content class="ion-padding visor-modal">
            <img *ngIf="fotoSeleccionada" [src]="fotoSeleccionada.url" alt="Vista ampliada" />
          </ion-content>
        </ng-template>
      </ion-modal>

      <ion-alert
        [isOpen]="alertaEliminarAbierta"
        header="Confirmar eliminación"
        message="¿Deseas eliminar esta inspección de forma permanente?"
        [buttons]="alertButtons"
        (didDismiss)="alertaEliminarAbierta = false"
      ></ion-alert>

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
      .detalle-card ion-card-title {
        font-size: 1.25rem;
        font-weight: 800;
        color: #162635;
        margin-top: 6px;
      }
      .detalle-card ion-card-subtitle {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
        color: #64748b;
        font-size: 0.85rem;
        text-transform: none;
      }
      .fila-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 4px;
      }
      .status-chip {
        height: 26px;
        margin: 0;
        font-size: 0.76rem;
      }
      .info-grid {
        display: grid;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 12px;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
      }
      .info-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .info-label {
        font-size: 0.84rem;
        color: #64748b;
        font-weight: 500;
      }
      .info-value {
        font-size: 0.88rem;
        color: #162635;
        font-weight: 700;
      }
      .obs-box {
        margin-top: 14px;
        padding: 12px 14px;
        border-radius: 12px;
        background: #f8fafc;
        border-left: 3px solid var(--ion-color-primary);
      }
      .obs-title {
        display: block;
        font-size: 0.76rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--ion-color-primary);
        margin-bottom: 4px;
      }
      .obs-box p {
        margin: 0;
        color: #334155;
        font-size: 0.9rem;
        line-height: 1.5;
      }
      .seccion-fotos {
        margin-top: 18px;
      }
      .fotos-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }
      .fotos-header strong {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #162635;
        font-size: 0.92rem;
      }
      .fotos-hint {
        font-size: 0.76rem;
        color: #64748b;
      }
      .foto-col {
        padding: 4px;
      }
      .estado-centrado {
        text-align: center;
        padding: 48px 16px;
        color: #64748b;
      }
      .miniatura {
        width: 100%;
        height: 136px;
        object-fit: cover;
        border-radius: 12px;
        cursor: pointer;
        border: 1px solid #e2e8f0;
      }
      .visor-modal {
        --background: #0f172a;
      }
      .visor-modal img {
        width: 100%;
        height: auto;
        border-radius: 12px;
      }
    `,
  ],
})
export class DetalleInspeccionPage implements OnInit {
  readonly Boolean = Boolean;
  inspeccion: Inspeccion | null = null;
  fotoSeleccionada: FotografiaInspeccion | null = null;
  cargando = false;
  alertaEliminarAbierta = false;
  toastAbierto = false;
  toastMensaje = '';
  toastColor: 'success' | 'danger' = 'danger';

  alertButtons = [
    {
      text: 'Cancelar',
      role: 'cancel',
    },
    {
      text: 'Eliminar',
      role: 'confirm',
      handler: () => this.eliminarInspeccion(),
    },
  ];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly inspeccionesService: InspeccionesService,
    private readonly cdr: ChangeDetectorRef,
  ) {
    addIcons({ trashOutline, closeOutline, calendarOutline, cameraOutline });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.mostrarErrorYRegresar('No se indicó qué inspección consultar.');
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();
    this.inspeccionesService
      .obtenerPorId(id)
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (data) => {
          this.inspeccion = data;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.toastMensaje =
            error.status === 404
              ? 'La inspección no existe o no tienes permiso para verla.'
              : 'No se pudo cargar el detalle de la inspección.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
          this.cdr.markForCheck();
          if (error.status === 404 || error.status === 400) {
            setTimeout(() => this.router.navigateByUrl('/inspecciones', { replaceUrl: true }), 2500);
          }
        },
      });
  }

  colorSeveridad(sev: string): string {
    switch (sev) {
      case 'Crítica':
        return 'danger';
      case 'Alta':
        return 'warning';
      case 'Media':
        return 'primary';
      default:
        return 'medium';
    }
  }

  abrirFoto(foto: FotografiaInspeccion): void {
    this.fotoSeleccionada = foto;
    this.cdr.markForCheck();
  }

  confirmarEliminacion(): void {
    this.alertaEliminarAbierta = true;
    this.cdr.markForCheck();
  }

  private eliminarInspeccion(): void {
    if (!this.inspeccion) {
      return;
    }

    this.inspeccionesService.eliminarInspeccion(this.inspeccion.id).subscribe({
      next: () => {
        this.toastMensaje = 'Inspección eliminada.';
        this.toastColor = 'success';
        this.toastAbierto = true;
        this.cdr.markForCheck();
        this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
      },
      error: () => {
        this.toastMensaje = 'No se pudo eliminar la inspección.';
        this.toastColor = 'danger';
        this.toastAbierto = true;
        this.cdr.markForCheck();
      },
    });
  }

  private mostrarErrorYRegresar(mensaje: string): void {
    this.toastMensaje = mensaje;
    this.toastColor = 'danger';
    this.toastAbierto = true;
    this.cdr.markForCheck();
    setTimeout(() => this.router.navigateByUrl('/inspecciones', { replaceUrl: true }), 2500);
  }
}
