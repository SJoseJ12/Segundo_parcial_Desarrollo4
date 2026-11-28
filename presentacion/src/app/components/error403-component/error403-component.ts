import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { RUTA_POR_ROL } from '../../shared/models/roles';
import { AuthService } from '../../shared/services/auth-service';

@Component({
  imports: [MatCardModule, MatButtonModule, MatIconModule],
  selector: 'app-error403-component',
  styleUrl: './error403-component.css',
  templateUrl: './error403-component.html'
})
export class Error403Component {
  private readonly srvAuth = inject(AuthService);
  private readonly router = inject(Router);

  volver(): void {
    if (!this.srvAuth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    const ruta = RUTA_POR_ROL[this.srvAuth.userActualS().rol] ?? '/login';
    this.router.navigate([ruta]);
  }
}
