export interface IToken {
  token: string;
  tkRef: string;
}

export interface LoginForm {
  idUsuario: string;
  passw: string;
}

export interface Admin {
  idUsuario: string;
  nombre: string;
  correo: string;
  direccion: string;
}

export type AdminCreateInput = Admin;
export type AdminUpdateInput = Omit<Admin, 'idUsuario'>;

export interface Alumno {
  idUsuario: string;
  nombre: string;
  fecha_Ingreso: string;
  celular?: string | null;
  genero?: string | null;
  carrera: string;
  correo: string;
  direccion: string;
}

export type AlumnoCreateInput = Alumno;
export type AlumnoUpdateInput = Omit<Alumno, 'idUsuario'>;
