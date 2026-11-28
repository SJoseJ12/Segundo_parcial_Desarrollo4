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
import { Alumno } from '../../shared/models/interfaces';
import { AlumnoService } from '../../shared/services/alumno-service';
import { DialogoGeneral } from '../forms/dialogo-general/dialogo-general';
import { FrmAlumno } from '../forms/frm-alumno/frm-alumno';

type FilterAlumnoForm = {
  nombre: string;
  carrera: string;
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
  selector: 'app-alumno-component',
  styleUrl: './alumno-component.css',
  templateUrl: './alumno-component.html'
})
export class AlumnoComponent implements OnInit {
  panelFilterState = signal(false);
  buscarID = signal<string | null>(null);

  displayedColumns: string[] = [
    'idUsuario',
    'nombre',
    'fecha_Ingreso',
    'celular',
    'genero',
    'carrera',
    'correo',
    'direccion',
    'botonera'
  ];
  dataSource = signal<Alumno[]>([]);

  srvAlumno = inject(AlumnoService);
  dialog = inject(MatDialog);

  objFilter = signal<FilterAlumnoForm>({
    nombre: '',
    carrera: ''
  });

  frmFilter = form(this.objFilter, (s) => {
    s.nombre;
    s.carrera;
  });

  constructor() {
    effect(() => {
      const resource = this.srvAlumno.alumnos;
      if (resource.status() === 'resolved') {
        this.dataSource.set(resource.value() ?? []);
      } else if (resource.status() === 'error') {
        this.dataSource.set([]);
      }
    });

    effect(() => {
      const id = this.buscarID();
      const respuesta = this.srvAlumno.alumnoPorId;

      if (id === null) {
        return;
      }

      if (respuesta.status() === 'resolved') {
        const registros = respuesta.value() ?? [];
        const alumno = registros[0];
        this.buscarID.set(null);
        this.srvAlumno.limpiarBusqueda();

        if (!alumno) {
          this.alerta('info', 'No encontrado', 'El alumno no existe (204).', 'Cerrar');
          return;
        }
        this.mostrarDialogo('Editar Alumno', alumno, id);
      } else if (respuesta.status() === 'error') {
        this.buscarID.set(null);
        this.srvAlumno.limpiarBusqueda();
        this.alerta('error', 'Error', 'No se pudo cargar el alumno.', 'Cerrar');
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

  public mostrarDialogo(titulo: string, datos?: Alumno, idUsuario?: string): void {
    const dialogRef = this.dialog.open(FrmAlumno, {
      width: '60vw',
      maxWidth: '42rem',
      data: {
        title: titulo,
        data: datos
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((objAlumno: Alumno | false | undefined) => {
      if (objAlumno === undefined || objAlumno === false) {
        return;
      }

      const operacion = idUsuario ? 'modificar' : 'crear';
      this.srvAlumno.guardar(objAlumno, idUsuario).subscribe({
        next: (resp) => {
          const msg = obtenerMensajeResultado(operacion, resp.status, 'Alumno');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
          this.srvAlumno.recargar();
        },
        error: (err: HttpErrorResponse) => {
          const msg = obtenerMensajeResultado(operacion, err.status, 'Alumno');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
        }
      });
    });
  }

  onCreate(): void {
    this.mostrarDialogo('Nuevo Alumno');
  }

  onEdit(idUsuario: string): void {
    this.buscarID.set(idUsuario);
    this.srvAlumno.buscarPorId(idUsuario);
  }

  onDelete(idUsuario: string): void {
    const confirmRef = this.dialog.open(DialogoGeneral, {
      width: '400px',
      disableClose: true,
      data: {
        icono: 'warning',
        titulo: 'Confirmar eliminación',
        texto: `¿Está seguro de que desea eliminar al alumno ${idUsuario}?`,
        textoAceptar: 'Sí, eliminar',
        textoCancelar: 'Cancelar'
      }
    });

    confirmRef.afterClosed().subscribe((confirmado: boolean) => {
      if (confirmado !== true) {
        return;
      }

      this.srvAlumno.eliminar(idUsuario).subscribe({
        next: (resp) => {
          const msg = obtenerMensajeResultado('eliminar', resp.status, 'Alumno');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
          this.srvAlumno.recargar();
        },
        error: (err: HttpErrorResponse) => {
          const msg = obtenerMensajeResultado('eliminar', err.status, 'Alumno');
          this.alerta(msg.icono, msg.titulo, msg.texto, 'Cerrar');
        }
      });
    });
  }

  resetFilter(): void {
    this.objFilter.set({ nombre: '', carrera: '' });
    this.srvAlumno.filtrar({});
  }

  onFilterClose(): void {
    this.resetFilter();
  }

  toggleFilterPanel(): void {
    this.panelFilterState.update((isOpen) => !isOpen);
  }

  onFilterChange(): void {
    this.srvAlumno.filtrar({
      nombre: this.objFilter().nombre,
      carrera: this.objFilter().carrera
    });
  }

  ngOnInit(): void {
    this.resetFilter();
  }
}
