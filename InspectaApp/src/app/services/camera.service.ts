import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { FotografiaInspeccion, SeveridadInspeccion } from '../models/inspeccion.models';

export const MAX_FOTOS = 3;

@Injectable({
  providedIn: 'root',
})
export class CameraService {
  async capturarFoto(): Promise<FotografiaInspeccion> {
    const permissions = await Camera.checkPermissions();
    if (permissions.camera !== 'granted') {
      const requested = await Camera.requestPermissions({ permissions: ['camera'] });
      if (requested.camera !== 'granted') {
        throw new Error(
          'Permiso de cámara denegado. Habilítalo en los ajustes del dispositivo para tomar evidencia fotográfica.'
        );
      }
    }

    const photo = await Camera.getPhoto({
      source: CameraSource.Camera,
      resultType: CameraResultType.Base64,
      quality: 65,
      width: 1024,
      height: 1024,
      correctOrientation: true,
      saveToGallery: false,
    });

    if (!photo.base64String) {
      throw new Error('No se pudo obtener la imagen desde la cámara.');
    }

    const mime = photo.format ? `image/${photo.format}` : 'image/jpeg';
    return {
      url: `data:${mime};base64,${photo.base64String}`,
      base64: photo.base64String,
      webPath: photo.webPath,
    };
  }

  validarCantidadFotos(
    cantidad: number,
    severidad?: SeveridadInspeccion | null
  ): { valido: boolean; mensaje?: string } {
    const minimoRequerido = severidad === 'Crítica' ? 2 : 1;

    if (cantidad < minimoRequerido) {
      return {
        valido: false,
        mensaje:
          severidad === 'Crítica'
            ? 'La severidad Crítica exige al menos 2 fotografías de evidencia.'
            : 'Debes adjuntar al menos 1 fotografía capturada con la cámara.',
      };
    }

    if (cantidad > MAX_FOTOS) {
      return {
        valido: false,
        mensaje: `Solo se permiten como máximo ${MAX_FOTOS} fotografías por inspección.`,
      };
    }

    return { valido: true };
  }

  base64ToBlob(base64: string, contentType = 'image/jpeg'): Blob {
    const byteCharacters = atob(base64);
    const byteArrays: Uint8Array[] = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    return new Blob(byteArrays as BlobPart[], { type: contentType });
  }
}
