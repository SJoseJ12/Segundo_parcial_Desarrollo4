import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { LoginForm } from '../../../shared/models/interfaces';

@Component({
  selector: 'app-frm-login',
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatFormField,
    FormRoot,
    MatInput,
    FormField
  ],
  templateUrl: './frm-login.html',
  styleUrl: './frm-login.css'
})
export class FrmLogin {
  dialogRef = inject(MatDialogRef<FrmLogin>);
  private readonly data = inject<{ error?: boolean } | null>(MAT_DIALOG_DATA, { optional: true });
  public mostrarError = signal(Boolean(this.data?.error));

  objLogin = signal<LoginForm>({
    idUsuario: '',
    passw: ''
  });

  frmLogin = form(
    this.objLogin,
    (s) => {
      required(s.idUsuario, { message: 'Usuario o correo es requerido' });
      required(s.passw, { message: 'Contraseña es requerida' });
    },
    {
      submission: {
        action: async () => {
          this.dialogRef.close(this.objLogin());
        }
      }
    }
  );
}
