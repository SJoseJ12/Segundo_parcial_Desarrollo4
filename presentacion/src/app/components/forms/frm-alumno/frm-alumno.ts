import { Component, inject, OnInit, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
  readonly,
  required,
  RootFieldContext,
  validate
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { requeridoTexto } from '../../../shared/helpers/form-validators';
import { Alumno } from '../../../shared/models/interfaces';
import { DialogoGeneral } from '../dialogo-general/dialogo-general';

export interface FrmAlumnoData {
  title: string;
  data?: Alumno;
}

type AlumnoFormModel = {
  idUsuario: string;
  nombre: string;
  fecha_Ingreso: string;
  celular: string;
  genero: string;
  carrera: string;
  correo: string;
  direccion: string;
};

@Component({
  imports: [
    MatDialogModule,
    MatDividerModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    FormRoot,
    FormField
  ],
  selector: 'app-frm-alumno',
  styleUrl: './frm-alumno.css',
  templateUrl: './frm-alumno.html'
})
export class FrmAlumno implements OnInit {
  titulo = 'Formulario de Alumno';
  dialogRef = inject(MatDialogRef<FrmAlumno>);
  private readonly dialog = inject(MatDialog);
  private readonly data = inject<FrmAlumnoData>(MAT_DIALOG_DATA);
  readonly isEditing = this.data.data !== undefined;

  objAlumno = signal<AlumnoFormModel>({
    idUsuario: '',
    nombre: '',
    fecha_Ingreso: '',
    celular: '',
    genero: '',
    carrera: '',
    correo: '',
    direccion: ''
  });

  frmAlumno = form(
    this.objAlumno,
    (s) => {
      readonly(s.idUsuario, { when: () => this.isEditing });
      if (!this.isEditing) {
        requeridoTexto(s.idUsuario, 'El ID de usuario es obligatorio');
        maxLength(s.idUsuario, 15, { message: 'Máximo 15 caracteres' });
      }

      requeridoTexto(s.nombre, 'El nombre es obligatorio');
      maxLength(s.nombre, 70, { message: 'Máximo 70 caracteres' });

      required(s.fecha_Ingreso, { message: 'La fecha de ingreso es obligatoria' });
      pattern(s.fecha_Ingreso, /^\d{4}-\d{2}-\d{2}$/, {
        message: 'Formato de fecha inválido (AAAA-MM-DD)'
      });

      maxLength(s.celular, 10, { message: 'Máximo 10 caracteres' });

      maxLength(s.genero, 1, { message: 'Debe ser M o F' });
      validate(s.genero, (ctx: RootFieldContext<string>) => {
        const val = ctx.value();
        return val === '' || val === 'M' || val === 'F'
          ? null
          : { kind: 'genero', message: 'El género debe ser M o F' };
      });

      requeridoTexto(s.carrera, 'La carrera es obligatoria');
      maxLength(s.carrera, 25, { message: 'Máximo 25 caracteres' });

      required(s.correo, { message: 'El correo es obligatorio' });
      maxLength(s.correo, 100, { message: 'Máximo 100 caracteres' });
      pattern(s.correo, /^[^\s@]+@[^\s@]+$/, { message: 'Formato de correo inválido' });

      requeridoTexto(s.direccion, 'La dirección es obligatoria');
      maxLength(s.direccion, 255, { message: 'Máximo 255 caracteres' });
    },
    {
      submission: {
        action: async () => {
          const accion = this.isEditing ? 'modificar' : 'guardar';
          const confirmRef = this.dialog.open(DialogoGeneral, {
            width: '400px',
            disableClose: true,
            data: {
              icono: 'help_outline',
              titulo: 'Confirmar operación',
              texto: `¿Está seguro de que desea ${accion} este alumno?`,
              textoAceptar: 'Sí',
              textoCancelar: 'No'
            }
          });

          confirmRef.afterClosed().subscribe((confirmado: boolean) => {
            if (confirmado === true) {
              const actual = this.objAlumno();
              const payload: Alumno = {
                idUsuario: actual.idUsuario.trim(),
                nombre: actual.nombre.trim(),
                fecha_Ingreso: actual.fecha_Ingreso.trim(),
                celular: actual.celular.trim() || null,
                genero: actual.genero.trim() || null,
                carrera: actual.carrera.trim(),
                correo: actual.correo.trim(),
                direccion: actual.direccion.trim()
              };
              this.dialogRef.close(payload);
            }
          });
        }
      }
    }
  );

  ngOnInit(): void {
    this.titulo = this.data.title;
    if (this.data.data) {
      this.objAlumno.set({
        idUsuario: this.data.data.idUsuario,
        nombre: this.data.data.nombre,
        fecha_Ingreso: this.data.data.fecha_Ingreso,
        celular: this.data.data.celular ?? '',
        genero: this.data.data.genero ?? '',
        carrera: this.data.data.carrera,
        correo: this.data.data.correo,
        direccion: this.data.data.direccion
      });
    }
  }
}
