import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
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
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonDatetime,
  IonLabel,
  IonRadio,
  IonRadioGroup,
  IonToggle,
  IonButton,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonLoading,
  IonToast,
} from '@ionic/angular';
import {
  EstadoInspeccion,
  FotografiaInspeccion,
  SeveridadInspeccion,
  TipoInspeccion,
} from '../../models/inspeccion.models';
import { InspeccionesService } from '../../services/inspecciones.service';
import { CameraService, MAX_FOTOS } from '../../services/camera.service';

function fechaNoFuturaValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = control.value as string;
    if (!valor) {
      return null;
    }
    const soloFecha = valor.slice(0, 10);
    const fecha = new Date(`${soloFecha}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(soloFecha) || Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== soloFecha) {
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
    IonLabel,
    IonRadio,
    IonRadioGroup,
    IonToggle,
    IonButton,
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
      <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
        <ion-item lines="full">
          <ion-input
            label="Sitio o equipo inspeccionado"
            labelPlacement="stacked"
            formControlName="sitioEquipo"
            maxlength="60"
            placeholder="Ej. Tablero Principal Planta Norte"
          ></ion-input>
        </ion-item>
        <div class="error-msg" *ngIf="form.controls.sitioEquipo.invalid && form.controls.sitioEquipo.touched">
          <ion-text color="danger" *ngIf="form.controls.sitioEquipo.errors?.['required']">
            El sitio o equipo es obligatorio.
          </ion-text>
          <ion-text color="danger" *ngIf="form.controls.sitioEquipo.errors?.['minlength']">
            Ingresa al menos 5 caracteres.
          </ion-text>
          <ion-text color="danger" *ngIf="form.controls.sitioEquipo.errors?.['maxlength']">
            Usa como máximo 60 caracteres.
          </ion-text>
        </div>

        <ion-item lines="full" class="ion-margin-top">
          <ion-select
            label="Tipo de inspección"
            labelPlacement="stacked"
            formControlName="tipoInspeccionId"
            placeholder="Selecciona una categoría"
          >
            <ion-select-option *ngFor="let tipo of tiposInspeccion" [value]="tipo.id">
              {{ tipo.nombre }}
            </ion-select-option>
          </ion-select>
        </ion-item>
        <div class="error-msg" *ngIf="form.controls.tipoInspeccionId.invalid && form.controls.tipoInspeccionId.touched">
          <ion-text color="danger">Debes seleccionar un tipo de inspección.</ion-text>
        </div>

        <ion-item lines="full" class="ion-margin-top">
          <ion-label position="stacked">Fecha de inspección</ion-label>
          <ion-datetime
            presentation="date"
            [max]="fechaMaxima"
            formControlName="fechaInspeccion"
          ></ion-datetime>
        </ion-item>
        <div class="error-msg" *ngIf="form.controls.fechaInspeccion.invalid && form.controls.fechaInspeccion.touched">
          <ion-text color="danger" *ngIf="form.controls.fechaInspeccion.errors?.['required']">
            La fecha de inspección es obligatoria.
          </ion-text>
          <ion-text color="danger" *ngIf="form.controls.fechaInspeccion.errors?.['fechaFutura']">
            La fecha de inspección no puede ser futura.
          </ion-text>
        </div>

        <ion-item lines="none" class="ion-margin-top">
          <ion-label>Estado de inspección</ion-label>
        </ion-item>
        <ion-radio-group formControlName="estado">
          <ion-item>
            <ion-radio value="Conforme">Conforme</ion-radio>
          </ion-item>
          <ion-item>
            <ion-radio value="No conforme">No conforme</ion-radio>
          </ion-item>
        </ion-radio-group>

        <ion-item lines="full" class="ion-margin-top" *ngIf="form.controls.estado.value === 'No conforme'">
          <ion-select
            label="Severidad"
            labelPlacement="stacked"
            formControlName="severidad"
            placeholder="Selecciona severidad"
          >
            <ion-select-option value="Baja">Baja</ion-select-option>
            <ion-select-option value="Media">Media</ion-select-option>
            <ion-select-option value="Alta">Alta</ion-select-option>
            <ion-select-option value="Crítica">Crítica</ion-select-option>
          </ion-select>
        </ion-item>
        <div
          class="error-msg"
          *ngIf="
            form.controls.estado.value === 'No conforme' &&
            form.controls.severidad.invalid &&
            form.controls.severidad.touched
          "
        >
          <ion-text color="danger">La severidad es obligatoria cuando la inspección es No conforme.</ion-text>
        </div>

        <ion-item lines="full" class="ion-margin-top">
          <ion-textarea
            label="Observaciones"
            labelPlacement="stacked"
            rows="3"
            formControlName="observaciones"
            placeholder="Describe hallazgos, estado físico o detalles..."
          ></ion-textarea>
        </ion-item>
        <div class="error-msg" *ngIf="form.controls.observaciones.invalid && form.controls.observaciones.touched">
          <ion-text color="danger" *ngIf="form.controls.observaciones.errors?.['required']">
            Las observaciones son obligatorias cuando la inspección es No conforme.
          </ion-text>
          <ion-text color="danger" *ngIf="form.controls.observaciones.errors?.['minlength']">
            Escribe al menos 20 caracteres.
          </ion-text>
        </div>

        <ion-item lines="none" class="ion-margin-top">
          <ion-toggle formControlName="requiereSeguimiento" labelPlacement="end">
            Requiere seguimiento
          </ion-toggle>
        </ion-item>

        <ion-item lines="full" *ngIf="form.controls.requiereSeguimiento.value">
          <ion-input
            label="Fecha de seguimiento"
            labelPlacement="stacked"
            type="date"
            formControlName="fechaSeguimiento"
          ></ion-input>
        </ion-item>
        <div class="error-msg" *ngIf="form.controls.requiereSeguimiento.value && form.touched">
          <ion-text color="danger" *ngIf="form.errors?.['fechaSeguimientoRequerida']">
            Indica una fecha de seguimiento.
          </ion-text>
          <ion-text color="danger" *ngIf="form.errors?.['seguimientoNoPosterior']">
            La fecha de seguimiento debe ser posterior a la fecha de inspección.
          </ion-text>
        </div>

        <!-- Evidencia fotográfica con @capacitor/camera -->
        <div class="seccion-fotos ion-margin-top">
          <div class="encabezado-fotos">
            <strong>Evidencia fotográfica ({{ fotosArray.length }} / {{ maxFotos }})</strong>
            <ion-button
              size="small"
              color="primary"
              type="button"
              (click)="tomarFoto()"
              [disabled]="fotosArray.length >= maxFotos"
            >
              Tomar foto
            </ion-button>
          </div>

          <p class="ayuda-fotos" *ngIf="form.controls.severidad.value === 'Crítica'">
            Severidad Crítica: se requieren al menos 2 fotografías.
          </p>

          <div class="error-msg" *ngIf="errorFotos">
            <ion-text color="danger">{{ errorFotos }}</ion-text>
          </div>

          <ion-grid *ngIf="fotosArray.length > 0">
            <ion-row>
              <ion-col size="6" *ngFor="let fotoCtrl of fotosArray.controls; let i = index">
                <div class="foto-card">
                  <img [src]="fotoCtrl.value.url" alt="Evidencia" />
                  <div class="foto-acciones">
                    <ion-button size="small" fill="outline" type="button" (click)="retomarFoto(i)">
                      Repetir
                    </ion-button>
                    <ion-button size="small" color="danger" fill="clear" type="button" (click)="quitarFoto(i)">
                      Quitar
                    </ion-button>
                  </div>
                </div>
              </ion-col>
            </ion-row>
          </ion-grid>
        </div>

        <ion-button
          expand="block"
          type="submit"
          color="primary"
          class="ion-margin-top"
          [disabled]="form.invalid || guardando"
        >
          Guardar inspección
        </ion-button>
      </form>

      <ion-loading [isOpen]="guardando" message="Guardando inspección..."></ion-loading>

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
      .error-msg {
        padding: 4px 16px 0;
        font-size: 0.8rem;
      }
      .seccion-fotos {
        padding-top: 8px;
      }
      .encabezado-fotos {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 4px;
      }
      .ayuda-fotos {
        font-size: 0.8rem;
        color: var(--ion-color-danger);
        padding: 4px 4px 0;
        margin: 0;
      }
      .foto-card {
        border: 1px solid var(--ion-color-light-shade);
        border-radius: 8px;
        overflow: hidden;
        background: #fff;
      }
      .foto-card img {
        width: 100%;
        height: 120px;
        object-fit: cover;
        display: block;
      }
      .foto-acciones {
        display: flex;
        justify-content: space-between;
        padding: 4px;
      }
    `,
  ],
})
export class NuevaInspeccionPage implements OnInit {
  readonly maxFotos = MAX_FOTOS;
  readonly fechaMaxima = fechaLocalHoy();
  tiposInspeccion: TipoInspeccion[] = [];
  errorFotos = '';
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
    private readonly router: Router
  ) {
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
      }
    );

    this.configurarReglasCondicionales();
    this.validarFotos();
  }

  get fotosArray(): FormArray<FormControl<FotografiaInspeccion>> {
    return this.form.controls.fotografias;
  }

  ngOnInit(): void {
    this.inspeccionesService.obtenerTiposInspeccion().subscribe({
      next: (tipos) => (this.tiposInspeccion = tipos ?? []),
      error: () => {
        this.toastMensaje = 'No se pudieron cargar los tipos de inspección.';
        this.toastColor = 'danger';
        this.toastAbierto = true;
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
    });

    this.form.controls.severidad.valueChanges.subscribe(() => {
      this.validarFotos();
    });

    this.form.controls.requiereSeguimiento.valueChanges.subscribe((requiere) => {
      if (!requiere) {
        this.form.controls.fechaSeguimiento.setValue('');
      }
      this.form.updateValueAndValidity();
    });
  }

  async tomarFoto(): Promise<void> {
    if (this.fotosArray.length >= MAX_FOTOS) {
      this.errorFotos = `Solo puedes adjuntar hasta ${MAX_FOTOS} fotografías.`;
      return;
    }

    try {
      const foto = await this.cameraService.capturarFoto();
      this.fotosArray.push(this.fb.control(foto));
      this.validarFotos();
    } catch (err: unknown) {
      this.toastMensaje = err instanceof Error ? err.message : 'Error al abrir la cámara.';
      this.toastColor = 'danger';
      this.toastAbierto = true;
    }
  }

  async retomarFoto(index: number): Promise<void> {
    try {
      const foto = await this.cameraService.capturarFoto();
      this.fotosArray.at(index).setValue(foto);
      this.validarFotos();
    } catch (err: unknown) {
      this.toastMensaje = err instanceof Error ? err.message : 'Error al repetir la foto.';
      this.toastColor = 'danger';
      this.toastAbierto = true;
    }
  }

  quitarFoto(index: number): void {
    this.fotosArray.removeAt(index);
    this.validarFotos();
  }

  private validarFotos(): boolean {
    const severidad = this.form.controls.severidad.value;
    const resultado = this.cameraService.validarCantidadFotos(this.fotosArray.length, severidad);
    this.errorFotos = resultado.valido ? '' : resultado.mensaje || 'Revisa la evidencia fotográfica.';
    return resultado.valido;
  }

  guardar(): void {
    this.form.markAllAsTouched();
    const fotosValidas = this.validarFotos();

    if (this.form.invalid || !fotosValidas) {
      this.toastMensaje = 'Revisa los campos obligatorios y la evidencia fotográfica.';
      this.toastColor = 'danger';
      this.toastAbierto = true;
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
    this.inspeccionesService
      .crearInspeccion(formData)
      .pipe(finalize(() => (this.guardando = false)))
      .subscribe({
        next: (inspeccion) => {
          this.toastMensaje = `Inspección ${inspeccion.codigo} registrada correctamente.`;
          this.toastColor = 'success';
          this.navegarAlListadoDespuesDelToast = true;
          this.toastAbierto = true;
        },
        error: (err) => {
          this.toastMensaje = err?.error?.message || 'No se pudo guardar la inspección.';
          this.toastColor = 'danger';
          this.toastAbierto = true;
        },
      });
  }

  cerrarToast(): void {
    this.toastAbierto = false;
    if (this.navegarAlListadoDespuesDelToast) {
      this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
    }
  }
}
