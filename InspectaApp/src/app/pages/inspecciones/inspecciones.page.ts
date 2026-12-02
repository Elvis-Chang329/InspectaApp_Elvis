import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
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
import { add, personCircleOutline, logOutOutline } from 'ionicons/icons';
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

      <ion-toolbar>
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
      </ion-toolbar>

      <ion-toolbar>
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

      <div class="estado-centrado" *ngIf="!cargando && inspeccionesFiltradas.length === 0">
        <p>No hay inspecciones registradas para este filtro.</p>
      </div>

      <ion-card *ngFor="let item of inspeccionesFiltradas" button (click)="verDetalle(item.id)">
        <ion-card-header>
          <div class="fila-chips">
            <ion-chip [color]="item.estado === 'Conforme' ? 'success' : 'danger'">
              <ion-label>{{ item.estado }}</ion-label>
            </ion-chip>
            <ion-chip *ngIf="item.severidad" [color]="colorSeveridad(item.severidad)">
              <ion-label>Severidad: {{ item.severidad }}</ion-label>
            </ion-chip>
          </div>
          <ion-card-title>{{ item.codigo }} — {{ item.sitioEquipo }}</ion-card-title>
          <ion-card-subtitle>
            {{ item.tipoInspeccionNombre || 'Tipo #' + item.tipoInspeccionId }} ·
            {{ item.fechaInspeccion | date: 'dd/MM/yyyy' }}
          </ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <img
            *ngIf="item.fotografias?.length"
            class="miniatura"
            [src]="item.fotografias[0].url"
            alt="Primera fotografía de evidencia"
          />
          <p *ngIf="item.observaciones">{{ item.observaciones }}</p>
          <p class="meta-fotos">Evidencias: {{ item.fotografias.length || 0 }} foto(s)</p>
        </ion-card-content>
      </ion-card>

      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button color="primary" (click)="nuevaInspeccion()">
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
      .dashboard-intro {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        padding: 14px 4px 18px;
      }
      .dashboard-intro h1 {
        margin: 0;
        color: #142b39;
        font-size: 1.55rem;
        font-weight: 750;
        letter-spacing: -0.03em;
      }
      .dashboard-intro p {
        margin: 6px 0 0;
        color: #667783;
        font-size: 0.9rem;
      }
      .dashboard-intro .eyebrow {
        margin: 0 0 5px;
        color: var(--ion-color-primary);
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
      .record-count {
        flex: 0 0 auto;
        padding: 8px 11px;
        border: 1px solid #dce7eb;
        border-radius: 999px;
        background: #fff;
        color: var(--ion-color-primary);
        font-size: 0.78rem;
        font-weight: 700;
      }
      .fila-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 6px;
      }
      .estado-centrado {
        text-align: center;
        padding: 36px 16px;
        color: var(--ion-color-medium);
      }
      .meta-fotos {
        margin-top: 6px;
        font-size: 0.85rem;
        font-weight: 600;
      }
      .miniatura {
        width: 100%;
        max-height: 180px;
        object-fit: cover;
        border-radius: 8px;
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
    private readonly router: Router
  ) {
    addIcons({ add, personCircleOutline, logOutOutline });
  }

  ionViewWillEnter(): void {
    this.cargarInspecciones();
  }

  cargarInspecciones(event?: CustomEvent): void {
    this.cargando = !event;
    this.inspeccionesService
      .listarInspecciones(this.filtroEstado)
      .pipe(
        finalize(() => {
          this.cargando = false;
          const refresher = event?.target as { complete?: () => void } | undefined;
          refresher?.complete?.();
        })
      )
      .subscribe({
        next: (lista) => {
          this.inspecciones = lista ?? [];
          this.aplicarFiltroLocal();
        },
        error: () => {
          this.toastMensaje = 'No se pudieron cargar las inspecciones desde el servidor.';
          this.toastAbierto = true;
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
