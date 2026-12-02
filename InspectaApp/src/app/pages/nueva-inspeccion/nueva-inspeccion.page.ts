import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, OnInit } from '@angular/core';
import { Component } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormGroup,
  NonNullableFormBuilder,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonItem,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonDatetime,
  IonDatetimeButton,
  IonModal,
  IonLabel,
  IonRadio,
  IonRadioGroup,
  IonToggle,
  IonButton,
  IonIcon,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonLoading,
  IonToast,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, calendarOutline, refreshOutline, trashOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import {
  EstadoInspeccion,
  FotografiaInspeccion,
  SeveridadInspeccion,
  TipoInspeccion,
} from '../../models/inspeccion.models';
import { CameraService } from '../../services/camera.service';
import { MAX_FOTOS } from '../../services/camera.service';
import { InspeccionesService } from '../../services/inspecciones.service';

function fechaNoFuturaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = control.value as string;
    if (!valor) {
      return null;
    }
    const soloFecha = valor.slice(0, 10);
    const fecha = new Date(`${soloFecha}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(soloFecha) ||
      Number.isNaN(fecha.getTime()) ||
      fecha.toISOString().slice(0, 10) !== soloFecha
    ) {
      return { fechaInvalida: true };
    }
    return soloFecha > fechaLocalHoy() ? { fechaFutura: true } : null;
  };
}

function fechaLocalHoy(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

function seguimientoPosteriorValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const requiere = Boolean(group.get('requiereSeguimiento')?.value);
    const fechaInspStr = group.get('fechaInspeccion')?.value as string;
    const fechaSegStr = group.get('fechaSeguimiento')?.value as string;

    if (!requiere) {
      return null;
    }

    if (!fechaSegStr) {
      return { fechaSeguimientoRequerida: true };
    }

    if (!fechaInspStr) {
      return null;
    }

    const fechaInsp = new Date(`${fechaInspStr.slice(0, 10)}T00:00:00`);
    const fechaSeg = new Date(`${fechaSegStr.slice(0, 10)}T00:00:00`);

    if (isNaN(fechaSeg.getTime())) {
      return { fechaSeguimientoInvalida: true };
    }

    return fechaSeg <= fechaInsp ? { seguimientoNoPosterior: true } : null;
  };
}

function evidenciaMinimaValidator(group: AbstractControl): ValidationErrors | null {
  const severidad = group.get('severidad')?.value;
  const fotografias = group.get('fotografias')?.value as FotografiaInspeccion[] | undefined;
  const minimo = severidad === 'Crítica' ? 2 : 1;
  const cantidad = fotografias?.length ?? 0;
  return cantidad >= minimo ? null : { evidenciaInsuficiente: { minimo, cantidad } };
}

interface InspeccionFormGroup {
  sitioEquipo: FormControl<string>;
  tipoInspeccionId: FormControl<number | null>;
  fechaInspeccion: FormControl<string>;
  estado: FormControl<EstadoInspeccion>;
  severidad: FormControl<SeveridadInspeccion | null>;
  observaciones: FormControl<string>;
  requiereSeguimiento: FormControl<boolean>;
  fechaSeguimiento: FormControl<string>;
  fotografias: FormArray<FormControl<FotografiaInspeccion>>;
}

@Component({
  selector: 'app-nueva-inspeccion',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonDatetime,
    IonDatetimeButton,
    IonModal,
    IonLabel,
    IonRadio,
    IonRadioGroup,
    IonToggle,
    IonButton,
    IonIcon,
    IonText,
    IonGrid,
    IonRow,
    IonCol,
    IonLoading,
    IonToast,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/inspecciones"></ion-back-button>
        </ion-buttons>
        <ion-title>Nueva inspección</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <form [formGroup]="form" (ngSubmit)="guardar()" novalidate class="form-layout">
        <!-- Sección 1: Datos generales -->
        <section class="form-card">
          <div class="section-header">
            <span class="section-eyebrow">1. DATOS GENERALES</span>
          </div>

          <ion-item lines="full" class="field-item">
            <ion-input
              label="Sitio o equipo inspeccionado"
              labelPlacement="stacked"
              formControlName="sitioEquipo"
              maxlength="60"
              placeholder="Ej. Tablero Principal Planta Norte"
            ></ion-input>
          </ion-item>
          <div class="field-meta">
            <span
              class="error-inline"
              *ngIf="
                form.controls.sitioEquipo.invalid &&
                (form.controls.sitioEquipo.touched || form.controls.sitioEquipo.dirty)
              "
            >
              <ion-text color="danger" *ngIf="form.controls.sitioEquipo.errors?.['required']">
                El sitio o equipo es obligatorio.
              </ion-text>
              <ion-text color="danger" *ngIf="form.controls.sitioEquipo.errors?.['minlength']">
                Ingresa al menos 5 caracteres.
              </ion-text>
              <ion-text color="danger" *ngIf="form.controls.sitioEquipo.errors?.['maxlength']">
                Máximo 60 caracteres.
              </ion-text>
            </span>
            <span class="char-count">{{ form.controls.sitioEquipo.value.length }}/60</span>
          </div>

          <ion-item lines="full" class="field-item">
            <ion-select
              label="Tipo de inspección"
              labelPlacement="stacked"
              interface="action-sheet"
              cancelText="Cancelar"
              formControlName="tipoInspeccionId"
              placeholder="Selecciona una categoría"
            >
              <ion-select-option *ngFor="let tipo of tiposInspeccion" [value]="tipo.id">
                {{ tipo.nombre }}
              </ion-select-option>
            </ion-select>
          </ion-item>
          <div
            class="error-msg"
            *ngIf="form.controls.tipoInspeccionId.invalid && form.controls.tipoInspeccionId.touched"
          >
            <ion-text color="danger">Debes seleccionar un tipo de inspección.</ion-text>
          </div>

          <ion-item lines="none" class="field-item date-item">
            <ion-icon name="calendar-outline" slot="start" class="date-icon"></ion-icon>
            <ion-label>
              <span class="date-label">Fecha de inspección</span>
              <p class="date-sub">Máximo hoy</p>
            </ion-label>
            <ion-datetime-button datetime="fecha-inspeccion-dt" slot="end"></ion-datetime-button>
          </ion-item>
          <div class="error-msg" *ngIf="form.controls.fechaInspeccion.invalid && form.controls.fechaInspeccion.touched">
            <ion-text color="danger" *ngIf="form.controls.fechaInspeccion.errors?.['required']">
              La fecha de inspección es obligatoria.
            </ion-text>
            <ion-text color="danger" *ngIf="form.controls.fechaInspeccion.errors?.['fechaFutura']">
              La fecha de inspección no puede ser futura.
            </ion-text>
          </div>

          <ion-modal [keepContentsMounted]="true" class="date-modal">
            <ng-template>
              <ion-datetime
                id="fecha-inspeccion-dt"
                presentation="date"
                locale="es-ES"
                [max]="fechaMaxima"
                [showDefaultButtons]="true"
                doneText="Listo"
                cancelText="Cancelar"
                formControlName="fechaInspeccion"
              ></ion-datetime>
            </ng-template>
          </ion-modal>
        </section>

        <!-- Sección 2: Resultado y observaciones -->
        <section class="form-card">
          <div class="section-header">
            <span class="section-eyebrow">2. RESULTADO DE LA INSPECCIÓN</span>
          </div>

          <ion-radio-group formControlName="estado" class="radio-list">
            <ion-item lines="full" class="field-item">
              <ion-radio value="Conforme" justify="space-between">
                <span class="radio-title">Conforme</span>
              </ion-radio>
            </ion-item>
            <ion-item lines="none" class="field-item">
              <ion-radio value="No conforme" justify="space-between">
                <span class="radio-title">No conforme</span>
              </ion-radio>
            </ion-item>
          </ion-radio-group>

          <ng-container *ngIf="form.controls.estado.value === 'No conforme'">
            <div class="divider"></div>
            <ion-item lines="full" class="field-item">
              <ion-select
                label="Nivel de severidad"
                labelPlacement="stacked"
                interface="action-sheet"
                cancelText="Cancelar"
                formControlName="severidad"
                placeholder="Selecciona severidad"
              >
                <ion-select-option value="Baja">Baja</ion-select-option>
                <ion-select-option value="Media">Media</ion-select-option>
                <ion-select-option value="Alta">Alta</ion-select-option>
                <ion-select-option value="Crítica">Crítica (requiere mín. 2 fotos)</ion-select-option>
              </ion-select>
            </ion-item>
            <div
              class="error-msg"
              *ngIf="
                form.controls.severidad.invalid && (form.controls.severidad.touched || form.controls.severidad.dirty)
              "
            >
              <ion-text color="danger">La severidad es obligatoria cuando la inspección es No conforme.</ion-text>
            </div>
          </ng-container>

          <div class="divider"></div>
          <ion-item lines="none" class="field-item">
            <ion-textarea
              label="Observaciones"
              labelPlacement="stacked"
              rows="3"
              autoGrow="true"
              formControlName="observaciones"
              [placeholder]="
                form.controls.estado.value === 'No conforme'
                  ? 'Describe el hallazgo con detalle (mínimo 20 caracteres)...'
                  : 'Describe estado físico o notas opcionales...'
              "
            ></ion-textarea>
          </ion-item>
          <div class="field-meta" *ngIf="form.controls.estado.value === 'No conforme'">
            <span
              class="error-inline"
              *ngIf="
                form.controls.observaciones.invalid &&
                (form.controls.observaciones.touched || form.controls.observaciones.dirty)
              "
            >
              <ion-text color="danger" *ngIf="form.controls.observaciones.errors?.['required']">
                Las observaciones son obligatorias.
              </ion-text>
              <ion-text color="danger" *ngIf="form.controls.observaciones.errors?.['minlength']">
                Escribe al menos 20 caracteres.
              </ion-text>
            </span>
            <span class="char-count">{{ form.controls.observaciones.value.trim().length }}/20 mín.</span>
          </div>
        </section>

        <!-- Sección 3: Seguimiento -->
        <section class="form-card">
          <div class="section-header">
            <span class="section-eyebrow">3. SEGUIMIENTO</span>
          </div>

          <ion-item [lines]="form.controls.requiereSeguimiento.value ? 'full' : 'none'" class="field-item">
            <ion-toggle formControlName="requiereSeguimiento" justify="space-between">
              <span class="toggle-title">Requiere seguimiento</span>
            </ion-toggle>
          </ion-item>

          <ng-container *ngIf="form.controls.requiereSeguimiento.value">
            <ion-item lines="none" class="field-item">
              <ion-input
                label="Fecha de seguimiento"
                labelPlacement="stacked"
                type="date"
                formControlName="fechaSeguimiento"
              ></ion-input>
            </ion-item>
            <div class="error-msg" *ngIf="form.touched || form.controls.fechaSeguimiento.dirty">
              <ion-text color="danger" *ngIf="form.errors?.['fechaSeguimientoRequerida']">
                Indica una fecha de seguimiento.
              </ion-text>
              <ion-text color="danger" *ngIf="form.errors?.['seguimientoNoPosterior']">
                La fecha de seguimiento debe ser posterior a la fecha de inspección.
              </ion-text>
            </div>
          </ng-container>
        </section>

        <!-- Sección 4: Evidencia fotográfica -->
        <section class="form-card">
          <div class="encabezado-fotos">
            <div>
              <span class="section-eyebrow">4. EVIDENCIA FOTOGRÁFICA</span>
              <p class="fotos-sub">
                {{ fotosArray.length }} de {{ maxFotos }} foto(s) ·
                {{ form.controls.severidad.value === 'Crítica' ? 'Mínimo 2 fotos (Crítica)' : 'Mínimo 1 foto' }}
              </p>
            </div>
            <ion-button
              size="small"
              color="primary"
              type="button"
              (click)="tomarFoto()"
              [disabled]="fotosArray.length >= maxFotos"
            >
              <ion-icon slot="start" name="camera-outline"></ion-icon>
              Tomar foto
            </ion-button>
          </div>

          <div class="foto-dropzone" *ngIf="fotosArray.length === 0" (click)="tomarFoto()">
            <ion-icon name="camera-outline"></ion-icon>
            <span>Toca aquí o en "Tomar foto" para capturar evidencia</span>
          </div>

          <div class="error-msg" *ngIf="mostrarErrorFotos && errorFotos">
            <ion-text color="danger">{{ errorFotos }}</ion-text>
          </div>

          <ion-grid *ngIf="fotosArray.length > 0" class="ion-no-padding fotos-grid">
            <ion-row>
              <ion-col size="6" *ngFor="let fotoCtrl of fotosArray.controls; let i = index" class="foto-col">
                <div class="foto-card">
                  <img [src]="fotoCtrl.value.url" alt="Evidencia" />
                  <div class="foto-acciones">
                    <ion-button size="small" fill="clear" color="primary" type="button" (click)="retomarFoto(i)">
                      <ion-icon slot="start" name="refresh-outline"></ion-icon>
                      Repetir
                    </ion-button>
                    <ion-button size="small" color="danger" fill="clear" type="button" (click)="quitarFoto(i)">
                      <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
                    </ion-button>
                  </div>
                </div>
              </ion-col>
            </ion-row>
          </ion-grid>
        </section>

        <div class="submit-block">
          <p class="pending-hint" *ngIf="form.invalid && resumenPendientes">Falta completar: {{ resumenPendientes }}</p>
          <ion-button
            expand="block"
            type="submit"
            color="primary"
            class="submit-btn"
            [disabled]="form.invalid || guardando"
          >
            <ion-icon slot="start" name="checkmark-circle-outline"></ion-icon>
            Guardar inspección
          </ion-button>
        </div>
      </form>

      <ion-loading
        [isOpen]="guardando"
        message="Guardando inspección..."
        (didDismiss)="guardando = false"
      ></ion-loading>

      <ion-toast
        [isOpen]="toastAbierto"
        [message]="toastMensaje"
        [color]="toastColor"
        [duration]="2500"
        (didDismiss)="cerrarToast()"
      ></ion-toast>
    </ion-content>
  `,
  styles: [
    `
      .form-layout {
        display: grid;
        gap: 14px;
        padding-bottom: 24px;
      }
      .form-card {
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 16px;
        padding: 12px 14px;
        box-shadow: 0 4px 16px rgb(15 23 42 / 4%);
      }
      .section-header {
        margin-bottom: 6px;
      }
      .section-eyebrow {
        display: block;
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
      .field-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        padding: 4px 2px 6px;
        font-size: 0.78rem;
      }
      .error-inline {
        flex: 1;
      }
      .char-count {
        margin-left: auto;
        color: #64748b;
        font-weight: 600;
        font-size: 0.74rem;
      }
      .error-msg {
        padding: 4px 2px 4px;
        font-size: 0.78rem;
      }
      .date-item {
        margin-top: 6px;
      }
      .date-icon {
        color: var(--ion-color-primary);
        font-size: 1.25rem;
        margin-inline-end: 10px;
      }
      .date-label {
        display: block;
        font-size: 0.9rem;
        font-weight: 600;
        color: #162635;
      }
      .date-sub {
        margin: 2px 0 0;
        font-size: 0.76rem;
        color: #64748b;
      }
      .date-modal {
        --width: fit-content;
        --min-width: 310px;
        --height: fit-content;
        --border-radius: 18px;
        --box-shadow: 0 16px 40px rgb(15 23 42 / 24%);
      }
      .radio-title,
      .toggle-title {
        font-size: 0.94rem;
        font-weight: 600;
        color: #162635;
      }
      .divider {
        height: 1px;
        background: #f1f5f9;
        margin: 8px 0;
      }
      .encabezado-fotos {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;
      }
      .fotos-sub {
        margin: 3px 0 0;
        font-size: 0.8rem;
        color: #64748b;
      }
      .foto-dropzone {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 22px 16px;
        border: 1.5px dashed #cbd5e1;
        border-radius: 12px;
        background: #f8fafc;
        color: #475569;
        font-size: 0.84rem;
        text-align: center;
        cursor: pointer;
      }
      .foto-dropzone ion-icon {
        font-size: 1.8rem;
        color: var(--ion-color-primary);
      }
      .fotos-grid {
        margin-top: 6px;
      }
      .foto-col {
        padding: 4px;
      }
      .foto-card {
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        overflow: hidden;
        background: #ffffff;
      }
      .foto-card img {
        width: 100%;
        height: 124px;
        object-fit: cover;
        display: block;
      }
      .foto-acciones {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 2px 4px;
      }
      .submit-block {
        padding-top: 4px;
      }
      .pending-hint {
        margin: 0 0 8px;
        text-align: center;
        font-size: 0.78rem;
        color: #64748b;
      }
      .submit-btn {
        --min-height: 48px;
        margin: 0;
      }
    `,
  ],
})
export class NuevaInspeccionPage implements OnInit {
  readonly maxFotos = MAX_FOTOS;
  readonly fechaMaxima = fechaLocalHoy();
  tiposInspeccion: TipoInspeccion[] = [];
  errorFotos = '';
  mostrarErrorFotos = false;
  guardando = false;
  toastAbierto = false;
  toastMensaje = '';
  toastColor: 'success' | 'danger' = 'danger';
  navegarAlListadoDespuesDelToast = false;

  form: FormGroup<InspeccionFormGroup>;

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly inspeccionesService: InspeccionesService,
    private readonly cameraService: CameraService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {
    addIcons({ cameraOutline, calendarOutline, refreshOutline, trashOutline, checkmarkCircleOutline });
    const hoyIso = this.fechaMaxima;

    this.form = this.fb.group<InspeccionFormGroup>(
      {
        sitioEquipo: this.fb.control('', {
          validators: [Validators.required, Validators.minLength(5), Validators.maxLength(60)],
        }),
        tipoInspeccionId: new FormControl<number | null>(null, {
          validators: [Validators.required],
        }),
        fechaInspeccion: this.fb.control(hoyIso, {
          validators: [Validators.required, fechaNoFuturaValidator()],
        }),
        estado: this.fb.control<EstadoInspeccion>('Conforme', {
          validators: [Validators.required],
        }),
        severidad: new FormControl<SeveridadInspeccion | null>(null),
        observaciones: this.fb.control(''),
        requiereSeguimiento: this.fb.control(false),
        fechaSeguimiento: this.fb.control(''),
        fotografias: this.fb.array<FormControl<FotografiaInspeccion>>([]),
      },
      {
        validators: [seguimientoPosteriorValidator(), evidenciaMinimaValidator],
      },
    );

    this.configurarReglasCondicionales();
    this.validarFotos();
  }

  get fotosArray(): FormArray<FormControl<FotografiaInspeccion>> {
    return this.form.controls.fotografias;
  }

  get resumenPendientes(): string {
    const pendientes: string[] = [];
    if (this.form.controls.sitioEquipo.invalid) pendientes.push('sitio/equipo (mín. 5 caracteres)');
    if (this.form.controls.tipoInspeccionId.invalid) pendientes.push('tipo de inspección');
    if (this.form.controls.fechaInspeccion.invalid) pendientes.push('fecha válida');
    if (this.form.controls.severidad.invalid) pendientes.push('severidad');
    if (this.form.controls.observaciones.invalid) pendientes.push('observaciones (mín. 20 caracteres)');
    if (this.form.errors?.['fechaSeguimientoRequerida'] || this.form.errors?.['seguimientoNoPosterior']) {
      pendientes.push('fecha de seguimiento posterior');
    }
    if (this.form.errors?.['evidenciaInsuficiente']) {
      const min = this.form.controls.severidad.value === 'Crítica' ? 2 : 1;
      pendientes.push(`al menos ${min} foto(s)`);
    }
    return pendientes.join(', ');
  }

  ngOnInit(): void {
    this.inspeccionesService.obtenerTiposInspeccion().subscribe({
      next: (tipos) => {
        this.tiposInspeccion = tipos ?? [];
        this.cdr.markForCheck();
      },
      error: () => {
        this.toastMensaje = 'No se pudieron cargar los tipos de inspección.';
        this.toastColor = 'danger';
        this.toastAbierto = true;
        this.cdr.markForCheck();
      },
    });
  }

  private configurarReglasCondicionales(): void {
    this.form.controls.estado.valueChanges.subscribe((estado) => {
      const sevCtrl = this.form.controls.severidad;
      const obsCtrl = this.form.controls.observaciones;

      if (estado === 'No conforme') {
        sevCtrl.setValidators([Validators.required]);
        obsCtrl.setValidators([Validators.required, Validators.minLength(20)]);
      } else {
        sevCtrl.clearValidators();
        sevCtrl.setValue(null);
        obsCtrl.clearValidators();
      }

      sevCtrl.updateValueAndValidity();
      obsCtrl.updateValueAndValidity();
      this.validarFotos();
      this.cdr.markForCheck();
    });

    this.form.controls.severidad.valueChanges.subscribe(() => {
      this.validarFotos();
      this.form.updateValueAndValidity();
      this.cdr.markForCheck();
    });

    this.form.controls.requiereSeguimiento.valueChanges.subscribe((requiere) => {
      if (!requiere) {
        this.form.controls.fechaSeguimiento.setValue('');
      }
      this.form.updateValueAndValidity();
      this.cdr.markForCheck();
    });
  }

  async tomarFoto(): Promise<void> {
    if (this.fotosArray.length >= MAX_FOTOS) {
      this.mostrarErrorFotos = true;
      this.errorFotos = `Solo puedes adjuntar hasta ${MAX_FOTOS} fotografías.`;
      this.cdr.markForCheck();
      return;
    }

    try {
      const foto = await this.cameraService.capturarFoto();
      this.fotosArray.push(this.fb.control(foto));
      this.validarFotos();
      this.form.updateValueAndValidity();
    } catch (err: unknown) {
      this.toastMensaje = err instanceof Error ? err.message : 'Error al abrir la cámara.';
      this.toastColor = 'danger';
      this.toastAbierto = true;
    } finally {
      this.cdr.markForCheck();
    }
  }

  async retomarFoto(index: number): Promise<void> {
    try {
      const foto = await this.cameraService.capturarFoto();
      this.fotosArray.at(index).setValue(foto);
      this.validarFotos();
      this.form.updateValueAndValidity();
    } catch (err: unknown) {
      this.toastMensaje = err instanceof Error ? err.message : 'Error al repetir la foto.';
      this.toastColor = 'danger';
      this.toastAbierto = true;
    } finally {
      this.cdr.markForCheck();
    }
  }

  quitarFoto(index: number): void {
    this.fotosArray.removeAt(index);
    this.mostrarErrorFotos = true;
    this.validarFotos();
    this.form.updateValueAndValidity();
    this.cdr.markForCheck();
  }

  private validarFotos(): boolean {
    const severidad = this.form.controls.severidad.value;
    const resultado = this.cameraService.validarCantidadFotos(this.fotosArray.length, severidad);
    this.errorFotos = resultado.valido ? '' : resultado.mensaje || 'Revisa la evidencia fotográfica.';
    return resultado.valido;
  }

  guardar(): void {
    this.form.markAllAsTouched();
    this.mostrarErrorFotos = true;
    const fotosValidas = this.validarFotos();

    if (this.form.invalid || !fotosValidas) {
      this.toastMensaje = 'Revisa los campos obligatorios y la evidencia fotográfica.';
      this.toastColor = 'danger';
      this.toastAbierto = true;
      this.cdr.markForCheck();
      return;
    }

    const raw = this.form.getRawValue();
    const formData = new FormData();
    formData.append('sitioEquipo', raw.sitioEquipo.trim());
    formData.append('tipoInspeccionId', String(raw.tipoInspeccionId));
    formData.append('fechaInspeccion', raw.fechaInspeccion.slice(0, 10));
    formData.append('estado', raw.estado);
    formData.append('observaciones', raw.observaciones.trim());
    formData.append('requiereSeguimiento', String(raw.requiereSeguimiento));

    if (raw.estado === 'No conforme' && raw.severidad) {
      formData.append('severidad', raw.severidad);
    }
    if (raw.requiereSeguimiento && raw.fechaSeguimiento) {
      formData.append('fechaSeguimiento', raw.fechaSeguimiento.slice(0, 10));
    }

    raw.fotografias.forEach((foto, idx) => {
      if (foto.base64) {
        const blob = this.cameraService.base64ToBlob(foto.base64, 'image/jpeg');
        formData.append('fotografias', blob, `evidencia_${idx + 1}.jpg`);
      }
    });

    this.guardando = true;
    this.cdr.markForCheck();
    this.inspeccionesService
      .crearInspeccion(formData)
      .pipe(
        finalize(() => {
          this.guardando = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (inspeccion) => {
          this.guardando = false;
          this.toastMensaje = `Inspección ${inspeccion.codigo} registrada correctamente.`;
          this.toastColor = 'success';
          this.navegarAlListadoDespuesDelToast = true;
          this.toastAbierto = true;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.guardando = false;
          this.toastMensaje = err?.error?.message || 'No se pudo guardar la inspección.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
          this.cdr.markForCheck();
        },
      });
  }

  cerrarToast(): void {
    this.toastAbierto = false;
    this.cdr.markForCheck();
    if (this.navegarAlListadoDespuesDelToast) {
      this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
    }
  }
}
