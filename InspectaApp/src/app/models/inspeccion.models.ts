export type EstadoInspeccion = 'Conforme' | 'No conforme';
export type SeveridadInspeccion = 'Baja' | 'Media' | 'Alta' | 'Crítica';

export interface UsuarioPerfil {
    id: number;
    correo: string;
    nombreCompleto: string;
    telefono: string;
    cargo: string;
    zonaAsignada: string;
    carneUltimos4?: string;
}

export interface TipoInspeccion {
    id: number;
    nombre: string;
    descripcion?: string;
}

export interface FotografiaInspeccion {
    id?: number;
    url: string;
    base64?: string;
    webPath?: string;
}

export interface Inspeccion {
    id: number;
    codigo: string;
    sitioEquipo: string;
    tipoInspeccionId: number;
    tipoInspeccionNombre?: string;
    fechaInspeccion: string;
    estado: EstadoInspeccion;
    severidad?: SeveridadInspeccion | null;
    observaciones?: string;
    requiereSeguimiento: boolean;
    fechaSeguimiento?: string | null;
    fotografias: FotografiaInspeccion[];
    creadoEn?: string;
}

export interface LoginResponse {
    token: string;
    usuario: UsuarioPerfil;
}
