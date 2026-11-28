import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AdminService } from './admin-service';
import { AlumnoService } from './alumno-service';

describe('Servicios CRUD: AdminService y AlumnoService', () => {
  let httpMock: HttpTestingController;
  let srvAdmin: AdminService;
  let srvAlumno: AlumnoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    httpMock = TestBed.inject(HttpTestingController);
    srvAdmin = TestBed.inject(AdminService);
    srvAlumno = TestBed.inject(AlumnoService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('AdminService usa /read si filtros están vacíos y /filtro solo con campos con valor', () => {
    srvAdmin.filtrar({ nombre: '', correo: '' });
    TestBed.tick();
    const reqRead = httpMock.expectOne(`${environment.servidor}/admin/read`);
    expect(reqRead.request.method).toBe('GET');
    reqRead.flush([]);

    srvAdmin.filtrar({ nombre: 'Luis', correo: '   ' });
    TestBed.tick();
    const reqFiltro = httpMock.expectOne(`${environment.servidor}/admin/filtro?nombre=Luis`);
    expect(reqFiltro.request.method).toBe('GET');
    reqFiltro.flush([]);
  });

  it('AdminService envía POST con idUsuario y PUT sin idUsuario', () => {
    srvAdmin
      .guardar({
        idUsuario: '999',
        nombre: 'Nuevo',
        correo: 'nuevo@test',
        direccion: 'Limon'
      })
      .subscribe();
    const reqPost = httpMock.expectOne(`${environment.servidor}/admin`);
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body.idUsuario).toBe('999');
    reqPost.flush({}, { status: 201, statusText: 'Created' });

    srvAdmin
      .guardar(
        {
          idUsuario: '999',
          nombre: 'Editado',
          correo: 'nuevo@test',
          direccion: 'Cartago'
        },
        '999'
      )
      .subscribe();
    const reqPut = httpMock.expectOne(`${environment.servidor}/admin/999`);
    expect(reqPut.request.method).toBe('PUT');
    expect(reqPut.request.body.idUsuario).toBeUndefined();
    expect(reqPut.request.body).toEqual({
      nombre: 'Editado',
      correo: 'nuevo@test',
      direccion: 'Cartago'
    });
    reqPut.flush({}, { status: 200, statusText: 'OK' });
  });

  it('AlumnoService usa /read si filtros están vacíos, /filtro parcial, POST con idUsuario y PUT sin idUsuario', () => {
    srvAlumno.filtrar({ nombre: '', carrera: '' });
    TestBed.tick();
    const reqRead = httpMock.expectOne(`${environment.servidor}/alumno/read`);
    reqRead.flush([]);

    srvAlumno.filtrar({ nombre: '', carrera: 'Informatica' });
    TestBed.tick();
    const reqFiltro = httpMock.expectOne(`${environment.servidor}/alumno/filtro?carrera=Informatica`);
    reqFiltro.flush([]);

    srvAlumno
      .guardar({
        idUsuario: '888',
        nombre: 'Ana',
        fecha_Ingreso: '2026-01-15',
        celular: null,
        genero: 'F',
        carrera: 'Informatica',
        correo: 'ana@test',
        direccion: 'Heredia'
      })
      .subscribe();
    const reqPost = httpMock.expectOne(`${environment.servidor}/alumno`);
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body.idUsuario).toBe('888');
    reqPost.flush({}, { status: 201, statusText: 'Created' });

    srvAlumno
      .guardar(
        {
          idUsuario: '888',
          nombre: 'Ana Maria',
          fecha_Ingreso: '2026-01-15',
          celular: '88887777',
          genero: 'F',
          carrera: 'Sistemas',
          correo: 'ana@test',
          direccion: 'Heredia'
        },
        '888'
      )
      .subscribe();
    const reqPut = httpMock.expectOne(`${environment.servidor}/alumno/888`);
    expect(reqPut.request.method).toBe('PUT');
    expect(reqPut.request.body.idUsuario).toBeUndefined();
    reqPut.flush({}, { status: 200, statusText: 'OK' });

    srvAlumno.eliminar('888').subscribe();
    const reqDel = httpMock.expectOne(`${environment.servidor}/alumno/888`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush({}, { status: 200, statusText: 'OK' });
  });
});
