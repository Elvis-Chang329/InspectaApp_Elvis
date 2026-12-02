import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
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
import { trashOutline, closeOutline } from 'ionicons/icons';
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

      <ion-card *ngIf="!cargando && inspeccion">
        <ion-card-header>
          <div class="fila-chips">
            <ion-chip [color]="inspeccion.estado === 'Conforme' ? 'success' : 'danger'">
              <ion-label>{{ inspeccion.estado }}</ion-label>
            </ion-chip>
            <ion-chip *ngIf="inspeccion.severidad" color="danger">
              <ion-label>Severidad: {{ inspeccion.severidad }}</ion-label>
            </ion-chip>
          </div>
          <ion-card-title>{{ inspeccion.sitioEquipo }}</ion-card-title>
          <ion-card-subtitle>
            {{ inspeccion.tipoInspeccionNombre || 'Tipo #' + inspeccion.tipoInspeccionId }} ·
            {{ inspeccion.fechaInspeccion | date: 'dd/MM/yyyy' }}
          </ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <p><strong>Código:</strong> {{ inspeccion.codigo }}</p>
          <p *ngIf="inspeccion.observaciones">
            <strong>Observaciones:</strong> {{ inspeccion.observaciones }}
          </p>
          <p>
            <strong>Requiere seguimiento:</strong>
            {{ inspeccion.requiereSeguimiento ? 'Sí' : 'No' }}
          </p>
          <p *ngIf="inspeccion.requiereSeguimiento && inspeccion.fechaSeguimiento">
            <strong>Fecha de seguimiento:</strong>
            {{ inspeccion.fechaSeguimiento | date: 'dd/MM/yyyy' }}
          </p>

          <div class="seccion-fotos ion-margin-top">
            <strong>Fotografías de evidencia ({{ inspeccion.fotografias.length || 0 }})</strong>
            <ion-grid>
              <ion-row>
                <ion-col size="6" *ngFor="let foto of inspeccion.fotografias">
                  <img
                    class="miniatura"
                    [src]="foto.url"
                    alt="Evidencia de inspección"
                    (click)="abrirFoto(foto)"
                  />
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
      .fila-chips {
        display: flex;
        gap: 6px;
        margin-bottom: 6px;
      }
      .estado-centrado {
        text-align: center;
        padding: 36px 16px;
        color: var(--ion-color-medium);
      }
      .miniatura {
        width: 100%;
        height: 130px;
        object-fit: cover;
        border-radius: 8px;
        cursor: pointer;
      }
      .visor-modal img {
        width: 100%;
        height: auto;
        border-radius: 8px;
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
    private readonly inspeccionesService: InspeccionesService
  ) {
    addIcons({ trashOutline, closeOutline });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.mostrarErrorYRegresar('No se indicó qué inspección consultar.');
      return;
    }

    this.cargando = true;
    this.inspeccionesService
      .obtenerPorId(id)
      .pipe(finalize(() => (this.cargando = false)))
      .subscribe({
        next: (data) => (this.inspeccion = data),
        error: (error) => {
          this.toastMensaje =
            error.status === 404
              ? 'La inspección no existe o no tienes permiso para verla.'
              : 'No se pudo cargar el detalle de la inspección.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
          if (error.status === 404 || error.status === 400) {
            setTimeout(() => this.router.navigateByUrl('/inspecciones', { replaceUrl: true }), 2500);
          }
        },
      });
  }

  abrirFoto(foto: FotografiaInspeccion): void {
    this.fotoSeleccionada = foto;
  }

  confirmarEliminacion(): void {
    this.alertaEliminarAbierta = true;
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
        this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
      },
      error: () => {
        this.toastMensaje = 'No se pudo eliminar la inspección.';
        this.toastColor = 'danger';
        this.toastAbierto = true;
      },
    });
  }

  private mostrarErrorYRegresar(mensaje: string): void {
    this.toastMensaje = mensaje;
    this.toastColor = 'danger';
    this.toastAbierto = true;
    setTimeout(() => this.router.navigateByUrl('/inspecciones', { replaceUrl: true }), 2500);
  }
}
