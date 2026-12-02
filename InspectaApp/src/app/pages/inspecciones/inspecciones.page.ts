import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSearchbar,
  IonRefresher,
  IonRefresherContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonChip,
  IonSpinner,
  IonFab,
  IonFabButton,
  IonToast,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  personCircleOutline,
  logOutOutline,
  clipboardOutline,
  cameraOutline,
  calendarOutline,
} from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../../environments/environment';
import { EstadoInspeccion, Inspeccion } from '../../models/inspeccion.models';
import { AuthService } from '../../services/auth.service';
import { InspeccionesService } from '../../services/inspecciones.service';

@Component({
  selector: 'app-inspecciones',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonSearchbar,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonChip,
    IonSpinner,
    IonFab,
    IonFabButton,
    IonToast,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>
          <ng-container *ngIf="authService.usuario$ | async as usuario; else encabezadoGenerico">
            {{ usuario.nombreCompleto }} · {{ usuario.carneUltimos4 || carneUltimos4 }}
          </ng-container>
          <ng-template #encabezadoGenerico>InspectaApp</ng-template>
        </ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="irAPerfil()" aria-label="Perfil">
            <ion-icon slot="icon-only" name="person-circle-outline"></ion-icon>
          </ion-button>
          <ion-button (click)="cerrarSesion()" aria-label="Cerrar sesión">
            <ion-icon slot="icon-only" name="log-out-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>

      <ion-toolbar class="filter-toolbar">
        <div class="segment-wrap">
          <ion-segment [(ngModel)]="filtroEstado" (ionChange)="cargarInspecciones()">
            <ion-segment-button value="Todas">
              <ion-label>Todas</ion-label>
            </ion-segment-button>
            <ion-segment-button value="Conforme">
              <ion-label>Conformes</ion-label>
            </ion-segment-button>
            <ion-segment-button value="No conforme">
              <ion-label>No conformes</ion-label>
            </ion-segment-button>
          </ion-segment>
        </div>
      </ion-toolbar>

      <ion-toolbar class="search-toolbar">
        <ion-searchbar
          [(ngModel)]="terminoBusqueda"
          (ionInput)="aplicarFiltroLocal()"
          placeholder="Buscar por código, sitio o equipo..."
          debounce="200"
        ></ion-searchbar>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" (ionRefresh)="refrescar($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="dashboard-intro">
        <div>
          <p class="eyebrow">PANEL DE CAMPO</p>
          <h1>Mis inspecciones</h1>
          <p>Consulta y da seguimiento a tus visitas.</p>
        </div>
        <span class="record-count">{{ inspeccionesFiltradas.length }} registros</span>
      </div>

      <div class="estado-centrado" *ngIf="cargando">
        <ion-spinner name="crescent" color="primary"></ion-spinner>
        <p>Cargando inspecciones...</p>
      </div>

      <div class="empty-card" *ngIf="!cargando && inspeccionesFiltradas.length === 0">
        <div class="empty-icon">
          <ion-icon name="clipboard-outline"></ion-icon>
        </div>
        <h2>Sin registros aún</h2>
        <p>No hay inspecciones registradas para este filtro. Crea una nueva visita para comenzar.</p>
        <ion-button color="primary" (click)="nuevaInspeccion()">
          <ion-icon slot="start" name="add"></ion-icon>
          Nueva inspección
        </ion-button>
      </div>

      <ion-card *ngFor="let item of inspeccionesFiltradas" button (click)="verDetalle(item.id)" class="insp-card">
        <ion-card-header>
          <div class="fila-chips">
            <ion-chip [color]="item.estado === 'Conforme' ? 'success' : 'danger'" class="status-chip">
              <ion-label>{{ item.estado }}</ion-label>
            </ion-chip>
            <ion-chip *ngIf="item.severidad" [color]="colorSeveridad(item.severidad)" class="status-chip">
              <ion-label>{{ item.severidad }}</ion-label>
            </ion-chip>
            <span class="codigo-badge">{{ item.codigo }}</span>
          </div>
          <ion-card-title>{{ item.sitioEquipo }}</ion-card-title>
          <ion-card-subtitle>
            <span>{{ item.tipoInspeccionNombre || 'Tipo #' + item.tipoInspeccionId }}</span>
            <span class="dot">·</span>
            <ion-icon name="calendar-outline"></ion-icon>
            <span>{{ item.fechaInspeccion | date: 'dd/MM/yyyy' : 'UTC' }}</span>
          </ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <img
            *ngIf="item.fotografias?.length"
            class="miniatura"
            [src]="item.fotografias[0].url"
            alt="Primera fotografía de evidencia"
          />
          <p class="obs-preview" *ngIf="item.observaciones">{{ item.observaciones }}</p>
          <div class="meta-row">
            <span class="meta-fotos">
              <ion-icon name="camera-outline"></ion-icon>
              {{ item.fotografias.length || 0 }} evidencia(s)
            </span>
            <span class="ver-mas">Ver detalle →</span>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button color="primary" (click)="nuevaInspeccion()" aria-label="Nueva inspección">
          <ion-icon name="add"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <ion-toast
        [isOpen]="toastAbierto"
        [message]="toastMensaje"
        color="danger"
        [duration]="2500"
        (didDismiss)="toastAbierto = false"
      ></ion-toast>
    </ion-content>
  `,
  styles: [
    `
      .filter-toolbar {
        --min-height: 52px;
        --padding-top: 8px;
        --padding-bottom: 4px;
        --padding-start: 12px;
        --padding-end: 12px;
        --border-width: 0;
      }
      .search-toolbar {
        --min-height: 52px;
        --padding-start: 8px;
        --padding-end: 8px;
      }
      .segment-wrap {
        width: 100%;
      }
      .dashboard-intro {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        padding: 8px 4px 16px;
      }
      .dashboard-intro h1 {
        margin: 0;
        color: #142b39;
        font-size: 1.5rem;
        font-weight: 800;
        letter-spacing: -0.03em;
      }
      .dashboard-intro p {
        margin: 4px 0 0;
        color: #64748b;
        font-size: 0.88rem;
      }
      .dashboard-intro .eyebrow {
        margin: 0 0 4px;
        color: var(--ion-color-primary);
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
      .record-count {
        flex: 0 0 auto;
        padding: 7px 12px;
        border: 1px solid #d5e3ea;
        border-radius: 999px;
        background: #ffffff;
        color: var(--ion-color-primary);
        font-size: 0.78rem;
        font-weight: 700;
        box-shadow: 0 2px 6px rgb(15 23 42 / 5%);
      }
      .estado-centrado {
        text-align: center;
        padding: 48px 16px;
        color: #64748b;
      }
      .empty-card {
        margin-top: 12px;
        padding: 32px 24px;
        border-radius: 20px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        text-align: center;
        box-shadow: 0 8px 24px rgb(15 23 42 / 5%);
      }
      .empty-icon {
        width: 60px;
        height: 60px;
        margin: 0 auto 14px;
        border-radius: 18px;
        background: #e6f2f6;
        color: var(--ion-color-primary);
        display: grid;
        place-items: center;
        font-size: 1.8rem;
      }
      .empty-card h2 {
        margin: 0 0 6px;
        font-size: 1.1rem;
        font-weight: 700;
        color: #162635;
      }
      .empty-card p {
        margin: 0 0 20px;
        font-size: 0.88rem;
        line-height: 1.45;
        color: #64748b;
      }
      .insp-card ion-card-title {
        font-size: 1.08rem;
        font-weight: 700;
        color: #162635;
        margin-top: 4px;
      }
      .insp-card ion-card-subtitle {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 0.82rem;
        color: #64748b;
        margin-top: 4px;
        text-transform: none;
      }
      .fila-chips {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 4px;
      }
      .status-chip {
        height: 26px;
        margin: 0;
        font-size: 0.74rem;
      }
      .codigo-badge {
        margin-left: auto;
        font-size: 0.75rem;
        font-weight: 700;
        color: #475569;
        background: #f1f5f9;
        padding: 4px 8px;
        border-radius: 6px;
      }
      .miniatura {
        width: 100%;
        height: 170px;
        object-fit: cover;
        border-radius: 12px;
        margin-bottom: 10px;
      }
      .obs-preview {
        margin: 0 0 10px;
        color: #334155;
        font-size: 0.88rem;
        line-height: 1.45;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .meta-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 8px;
        border-top: 1px solid #f1f5f9;
      }
      .meta-fotos {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 0.82rem;
        font-weight: 600;
        color: #475569;
      }
      .ver-mas {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--ion-color-primary);
      }
    `,
  ],
})
export class InspeccionesPage {
  readonly carneUltimos4 = environment.carneUltimos4;

  inspecciones: Inspeccion[] = [];
  inspeccionesFiltradas: Inspeccion[] = [];
  filtroEstado: EstadoInspeccion | 'Todas' = 'Todas';
  terminoBusqueda = '';

  cargando = false;
  toastAbierto = false;
  toastMensaje = '';

  constructor(
    private readonly inspeccionesService: InspeccionesService,
    public readonly authService: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {
    addIcons({ add, personCircleOutline, logOutOutline, clipboardOutline, cameraOutline, calendarOutline });
  }

  ionViewWillEnter(): void {
    this.cargarInspecciones();
  }

  cargarInspecciones(event?: CustomEvent): void {
    this.cargando = !event;
    this.cdr.markForCheck();
    this.inspeccionesService
      .listarInspecciones(this.filtroEstado)
      .pipe(
        finalize(() => {
          this.cargando = false;
          const refresher = event?.target as { complete?: () => void } | undefined;
          refresher?.complete?.();
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (lista) => {
          this.inspecciones = lista ?? [];
          this.aplicarFiltroLocal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.toastMensaje = 'No se pudieron cargar las inspecciones desde el servidor.';
          this.toastAbierto = true;
          this.cdr.markForCheck();
        },
      });
  }

  refrescar(event: CustomEvent): void {
    this.cargarInspecciones(event);
  }

  aplicarFiltroLocal(): void {
    const q = this.terminoBusqueda.trim().toLowerCase();
    if (!q) {
      this.inspeccionesFiltradas = [...this.inspecciones];
      return;
    }

    this.inspeccionesFiltradas = this.inspecciones.filter((ins) => {
      const codigo = (ins.codigo || '').toLowerCase();
      const sitio = (ins.sitioEquipo || '').toLowerCase();
      const tipo = (ins.tipoInspeccionNombre || '').toLowerCase();
      const obs = (ins.observaciones || '').toLowerCase();
      return codigo.includes(q) || sitio.includes(q) || tipo.includes(q) || obs.includes(q);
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

  nuevaInspeccion(): void {
    this.router.navigateByUrl('/nueva-inspeccion');
  }

  verDetalle(id: number): void {
    this.router.navigate(['/inspecciones', id]);
  }

  irAPerfil(): void {
    this.router.navigateByUrl('/perfil');
  }

  cerrarSesion(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigateByUrl('/login', { replaceUrl: true }),
    });
  }
}
