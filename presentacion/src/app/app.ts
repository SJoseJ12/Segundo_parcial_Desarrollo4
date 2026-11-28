import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule, RouterOutlet } from '@angular/router';
import { Roles } from './shared/models/roles';
import { AuthService } from './shared/services/auth-service';

type MenuItem = {
  label: string;
  icon: string;
  route: string;
  rol: number[];
};

@Component({
  imports: [
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    MatDividerModule
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html'
})
export class App {
  protected readonly title = signal('presentacion');
  protected readonly autService = inject(AuthService);

  menuItems: MenuItem[] = [
    { label: 'Administrador', icon: 'admin_panel_settings', route: 'admin', rol: [Roles.Admin] },
    { label: 'Persona', icon: 'person', route: 'persona', rol: [Roles.Admin, Roles.Persona] },
    { label: 'Alumno', icon: 'school', route: 'alumno', rol: [Roles.Admin, Roles.Alumno] },
    { label: 'Profesor', icon: 'menu_book', route: 'profesor', rol: [Roles.Admin, Roles.Profesor] },
    { label: 'Socio', icon: 'groups', route: 'socio', rol: [Roles.Admin, Roles.Socio] },
    { label: 'Doctor', icon: 'stethoscope', route: 'doctor', rol: [Roles.Admin, Roles.Doctor] }
  ];

  logout(): void {
    this.autService.logout();
  }

  loggedIn(): boolean {
    return (
      this.autService.isLoggedIn() ||
      (this.autService.hasRefreshToken() && this.autService.userActualS().idUsuario !== '')
    );
  }
}
