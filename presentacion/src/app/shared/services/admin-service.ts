import { HttpClient, httpResource, HttpResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Admin, AdminCreateInput, AdminUpdateInput } from '../models/interfaces';

export interface FiltroAdmin {
  nombre?: string;
  correo?: string;
}

const _SERVIDOR = `${environment.servidor}/admin`;

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly http = inject(HttpClient);

  private readonly parametros = signal<FiltroAdmin | null>(null);
  private readonly adminId = signal<string | null>(null);

  readonly admins = httpResource<Admin[] | null>(() => {
    const filtro = this.parametros();
    if (filtro === null) {
      return undefined;
    }

    const params: Record<string, string> = {};
    if (filtro.nombre?.trim()) {
      params['nombre'] = filtro.nombre.trim();
    }
    if (filtro.correo?.trim()) {
      params['correo'] = filtro.correo.trim();
    }

    if (Object.keys(params).length === 0) {
      return { url: `${_SERVIDOR}/read` };
    }

    return {
      url: `${_SERVIDOR}/filtro`,
      params
    };
  });

  readonly adminPorId = httpResource<Admin[] | null>(() => {
    const id = this.adminId();
    return id === null ? undefined : `${_SERVIDOR}/read/${encodeURIComponent(id)}`;
  });

  public buscarPorId(idUsuario: string): void {
    this.adminId.set(idUsuario);
  }

  public limpiarBusqueda(): void {
    this.adminId.set(null);
  }

  public filtrar(filtro: FiltroAdmin): void {
    this.parametros.set({ ...filtro });
  }

  public recargar(): void {
    if (this.parametros() === null) {
      this.parametros.set({});
    } else {
      this.admins.reload();
    }
  }

  public guardar(
    datos: AdminCreateInput | AdminUpdateInput,
    idUsuario?: string
  ): Observable<HttpResponse<unknown>> {
    if (idUsuario) {
      const cuerpo: AdminUpdateInput = {
        nombre: datos.nombre,
        correo: datos.correo,
        direccion: datos.direccion
      };
      return this.http.put(`${_SERVIDOR}/${encodeURIComponent(idUsuario)}`, cuerpo, {
        observe: 'response'
      });
    }

    return this.http.post(_SERVIDOR, datos as AdminCreateInput, {
      observe: 'response'
    });
  }

  public eliminar(idUsuario: string): Observable<HttpResponse<unknown>> {
    return this.http.delete(`${_SERVIDOR}/${encodeURIComponent(idUsuario)}`, {
      observe: 'response'
    });
  }
}
