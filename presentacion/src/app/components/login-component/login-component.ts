import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { LoginForm } from '../../shared/models/interfaces';
import { RUTA_POR_ROL } from '../../shared/models/roles';
import { AuthService } from '../../shared/services/auth-service';
import { FrmLogin } from '../forms/frm-login/frm-login';

@Component({
  imports: [],
  selector: 'app-login-component',
  styleUrl: './login-component.css',
  templateUrl: './login-component.html'
})
export class LoginComponent implements OnInit, OnDestroy {
  private readonly dialogo = inject(MatDialog);
  private readonly srvAuth = inject(AuthService);
  private readonly router = inject(Router);
  private dialogRef: MatDialogRef<FrmLogin> | null = null;

  private redirigirSegunRol(): void {
    const rol = this.srvAuth.userActualS().rol;
    const ruta = RUTA_POR_ROL[rol] ?? '/error403';
    this.router.navigate([ruta]);
  }

  private mostrarDialogo(errorLogin = false): void {
    this.dialogRef = this.dialogo.open(FrmLogin, {
      width: '100%',
      maxWidth: '400px',
      disableClose: true,
      data: { error: errorLogin }
    });

    this.dialogRef.afterClosed().subscribe((datosLogin: LoginForm | false | undefined) => {
      this.dialogRef = null;
      if (datosLogin === undefined || datosLogin === false) {
        return;
      }
      this.login(datosLogin);
    });
  }

  login(datos: LoginForm): void {
    this.srvAuth.login(datos).subscribe({
      next: (res) => {
        if (res === true) {
          this.redirigirSegunRol();
        } else {
          this.mostrarDialogo(true);
        }
      },
      error: () => {
        this.mostrarDialogo(true);
      }
    });
  }

  ngOnInit(): void {
    if (this.srvAuth.isLoggedIn()) {
      this.redirigirSegunRol();
      return;
    }
    this.mostrarDialogo();
  }

  ngOnDestroy(): void {
    this.dialogRef?.close(false);
    this.dialogRef = null;
  }
}
