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
import { Admin } from '../../../shared/models/interfaces';
import { DialogoGeneral } from '../dialogo-general/dialogo-general';

export interface FrmAdminData {
  title: string;
  data?: Admin;
}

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
  selector: 'app-frm-admin',
  styleUrl: './frm-admin.css',
  templateUrl: './frm-admin.html'
})
export class FrmAdmin implements OnInit {
  titulo = 'Formulario de Administrador';
  dialogRef = inject(MatDialogRef<FrmAdmin>);
  private readonly dialog = inject(MatDialog);
  private readonly data = inject<FrmAdminData>(MAT_DIALOG_DATA);
  readonly isEditing = this.data.data !== undefined;

  objAdmin = signal<Admin>({
    idUsuario: '',
    nombre: '',
    correo: '',
    direccion: ''
  });

  frmAdmin = form(
    this.objAdmin,
    (s) => {
      readonly(s.idUsuario, { when: () => this.isEditing });
      if (!this.isEditing) {
        required(s.idUsuario, { message: 'El ID de usuario es obligatorio' });
        maxLength(s.idUsuario, 15, { message: 'Máximo 15 caracteres' });
        validate(s.idUsuario, (ctx: RootFieldContext<string>) =>
          ctx.value().trim().length > 0 ? null : { kind: 'blank', message: 'El ID de usuario es obligatorio' }
        );
      }

      required(s.nombre, { message: 'El nombre es obligatorio' });
      maxLength(s.nombre, 70, { message: 'Máximo 70 caracteres' });
      validate(s.nombre, (ctx: RootFieldContext<string>) =>
        ctx.value().trim().length > 0 ? null : { kind: 'blank', message: 'El nombre es obligatorio' }
      );

      required(s.correo, { message: 'El correo es obligatorio' });
      maxLength(s.correo, 100, { message: 'Máximo 100 caracteres' });
      pattern(s.correo, /^[^\s@]+@[^\s@]+$/, { message: 'Formato de correo inválido' });

      required(s.direccion, { message: 'La dirección es obligatoria' });
      maxLength(s.direccion, 255, { message: 'Máximo 255 caracteres' });
      validate(s.direccion, (ctx: RootFieldContext<string>) =>
        ctx.value().trim().length > 0 ? null : { kind: 'blank', message: 'La dirección es obligatoria' }
      );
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
              texto: `¿Está seguro de que desea ${accion} este administrador?`,
              textoAceptar: 'Sí',
              textoCancelar: 'No'
            }
          });

          confirmRef.afterClosed().subscribe((confirmado: boolean) => {
            if (confirmado === true) {
              const actual = this.objAdmin();
              this.dialogRef.close({
                idUsuario: actual.idUsuario.trim(),
                nombre: actual.nombre.trim(),
                correo: actual.correo.trim(),
                direccion: actual.direccion.trim()
              });
            }
          });
        }
      }
    }
  );

  ngOnInit(): void {
    this.titulo = this.data.title;
    if (this.data.data) {
      this.objAdmin.set({
        idUsuario: this.data.data.idUsuario,
        nombre: this.data.data.nombre,
        correo: this.data.data.correo,
        direccion: this.data.data.direccion
      });
    }
  }
}
