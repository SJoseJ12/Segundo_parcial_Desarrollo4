import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { obtenerMensajeResultado } from '../../shared/helpers/http-mensajes';
import { Admin } from '../../shared/models/interfaces';
import { AdminService } from '../../shared/services/admin-service';
import { DialogoGeneral } from '../forms/dialogo-general/dialogo-general';
import { FrmAdmin } from '../forms/frm-admin/frm-admin';

type FilterAdminForm = {
  nombre: string;
  correo: string;
};

@Component({
  imports: [
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatInputModule,
    MatFormFieldModule,
    MatExpansionModule,
    FormField
  ],
  selector: 'app-admin-component',
  styleUrl: './admin-component.css',
  templateUrl: './admin-component.html'
})
export class AdminComponent implements OnInit {
  panelFilterState = signal(false);
  buscarID = signal<string | null>(null);

  displayedColumns: string[] = ['idUsuario', 'nombre', 'correo', 'direccion', 'botonera'];
  dataSource = signal<Admin[]>([]);

  srvAdmin = inject(AdminService);
  dialog = inject(MatDialog);

  objFilter = signal<FilterAdminForm>({
    nombre: '',
    correo: ''
  });

  frmFilter = form(this.objFilter, (s) => {
    s.nombre;
    s.correo;
  });

  constructor() {
    effect(() => {
      const resource = this.srvAdmin.admins;
      if (resource.status() === 'resolved') {
        this.dataSource.set(resource.value() ?? []);
      } else if (resource.status() === 'error') {
        this.dataSource.set([]);
      }
    });

    effect(() => {
      const id = this.buscarID();
      const respuesta = this.srvAdmin.adminPorId;

      if (id === null) {
        return;
      }

      if (respuesta.status() === 'resolved') {
        const registros = respuesta.value() ?? [];
        const admin = registros[0];
        this.buscarID.set(null);
        this.srvAdmin.limpiarBusqueda();

        if (!admin) {
          this.alerta('info', 'No encontrado', 'El administrador no existe (204).', 'Cerrar');
          return;
        }
        this.mostrarDialogo('Editar Administrador', admin, id);
      } else if (respuesta.status() === 'error') {
        this.buscarID.set(null);
        this.srvAdmin.limpiarBusqueda();
        this.alerta('error', 'Error', 'No se pudo cargar el administrador.', 'Cerrar');
      }
    });
  }

  private alerta(icono: string, titulo: string, mensaje: string, textoAceptar: string): void {
    this.dialog.open(DialogoGeneral, {
      width: '50vw',
      maxWidth: '35rem',
      data: {
        icono,
        titulo,
        texto: mensaje,
        textoAceptar
      }
    });
  }

  public mostrarDialogo(titulo: string, datos?: Admin, idUsuario?: string): void {
    const dialogRef = this.dialog.open(FrmAdmin, {
      width: '50vw',
      maxWidth: '35rem',
      data: {
        title: titulo,
        data: datos
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((objAdmin: Admin | false | undefined) => {
      if (objAdmin === undefined || objAdmin === false) {
        return;
      }

      const operacion = idUsuario ? 'modificar' : 'crear';
      this.srvAdmin.guardar(objAdmin, idUsuario).subscribe({
        next: (resp) => {
          const msg = obtenerMensajeResultado(operacion, resp.status, 'Administrador');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
          this.srvAdmin.recargar();
        },
        error: (err: HttpErrorResponse) => {
          const msg = obtenerMensajeResultado(operacion, err.status, 'Administrador');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
        }
      });
    });
  }

  onCreate(): void {
    this.mostrarDialogo('Nuevo Administrador');
  }

  onEdit(idUsuario: string): void {
    this.buscarID.set(idUsuario);
    this.srvAdmin.buscarPorId(idUsuario);
  }

  onDelete(idUsuario: string): void {
    const confirmRef = this.dialog.open(DialogoGeneral, {
      width: '400px',
      disableClose: true,
      data: {
        icono: 'warning',
        titulo: 'Confirmar eliminación',
        texto: `¿Está seguro de que desea eliminar al administrador ${idUsuario}?`,
        textoAceptar: 'Sí, eliminar',
        textoCancelar: 'Cancelar'
      }
    });

    confirmRef.afterClosed().subscribe((confirmado: boolean) => {
      if (confirmado !== true) {
        return;
      }

      this.srvAdmin.eliminar(idUsuario).subscribe({
        next: (resp) => {
          const msg = obtenerMensajeResultado('eliminar', resp.status, 'Administrador');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
          this.srvAdmin.recargar();
        },
        error: (err: HttpErrorResponse) => {
          const msg = obtenerMensajeResultado('eliminar', err.status, 'Administrador');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
        }
      });
    });
  }

  resetFilter(): void {
    this.objFilter.set({ nombre: '', correo: '' });
    this.srvAdmin.filtrar({});
  }

  onFilterClose(): void {
    this.resetFilter();
  }

  toggleFilterPanel(): void {
    this.panelFilterState.update((isOpen) => !isOpen);
  }

  onFilterChange(): void {
    this.srvAdmin.filtrar({
      nombre: this.objFilter().nombre,
      correo: this.objFilter().correo
    });
  }

  ngOnInit(): void {
    this.resetFilter();
  }
}
