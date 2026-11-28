import { HttpClient, httpResource, HttpResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Alumno, AlumnoCreateInput, AlumnoUpdateInput } from '../models/interfaces';

export interface FiltroAlumno {
  nombre?: string;
  carrera?: string;
}

const _SERVIDOR = `${environment.servidor}/alumno`;

@Injectable({
  providedIn: 'root'
})
export class AlumnoService {
  private readonly http = inject(HttpClient);

  private readonly parametros = signal<FiltroAlumno | null>(null);
  private readonly alumnoId = signal<string | null>(null);

  readonly alumnos = httpResource<Alumno[] | null>(() => {
    const filtro = this.parametros();
    if (filtro === null) {
      return undefined;
    }

    const params: Record<string, string> = {};
    if (filtro.nombre?.trim()) {
      params['nombre'] = filtro.nombre.trim();
    }
    if (filtro.carrera?.trim()) {
      params['carrera'] = filtro.carrera.trim();
    }

    if (Object.keys(params).length === 0) {
      return { url: `${_SERVIDOR}/read` };
    }

    return {
      url: `${_SERVIDOR}/filtro`,
      params
    };
  });

  readonly alumnoPorId = httpResource<Alumno[] | null>(() => {
    const id = this.alumnoId();
    return id === null ? undefined : `${_SERVIDOR}/read/${encodeURIComponent(id)}`;
  });

  public buscarPorId(idUsuario: string): void {
    this.alumnoId.set(idUsuario);
  }

  public limpiarBusqueda(): void {
    this.alumnoId.set(null);
  }

  public filtrar(filtro: FiltroAlumno): void {
    this.parametros.set({ ...filtro });
  }

  public recargar(): void {
    if (this.parametros() === null) {
      this.parametros.set({});
    } else {
      this.alumnos.reload();
    }
  }

  public guardar(
    datos: AlumnoCreateInput | AlumnoUpdateInput,
    idUsuario?: string
  ): Observable<HttpResponse<unknown>> {
    if (idUsuario) {
      const cuerpo: AlumnoUpdateInput = {
        nombre: datos.nombre,
        fecha_Ingreso: datos.fecha_Ingreso,
        celular: datos.celular ?? null,
        genero: datos.genero ?? null,
        carrera: datos.carrera,
        correo: datos.correo,
        direccion: datos.direccion
      };
      return this.http.put(`${_SERVIDOR}/${encodeURIComponent(idUsuario)}`, cuerpo, {
        observe: 'response'
      });
    }

    return this.http.post(_SERVIDOR, datos as AlumnoCreateInput, {
      observe: 'response'
    });
  }

  public eliminar(idUsuario: string): Observable<HttpResponse<unknown>> {
    return this.http.delete(`${_SERVIDOR}/${encodeURIComponent(idUsuario)}`, {
      observe: 'response'
    });
  }
}
