export enum Roles {
  Admin = 0,
  Persona = 1,
  Alumno = 2,
  Profesor = 3,
  Socio = 4,
  Doctor = 5
}

export const RUTA_POR_ROL: Record<number, string> = {
  [Roles.Admin]: '/admin',
  [Roles.Persona]: '/persona',
  [Roles.Alumno]: '/alumno',
  [Roles.Profesor]: '/profesor',
  [Roles.Socio]: '/socio',
  [Roles.Doctor]: '/doctor'
};

