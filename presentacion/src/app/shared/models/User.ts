export class User {
  idUsuario: string;
  nombre: string;
  rol: number;

  constructor(usr?: Partial<User>) {
    this.idUsuario = usr !== undefined && usr.idUsuario !== undefined ? usr.idUsuario : '';
    this.nombre = usr !== undefined && usr.nombre !== undefined ? usr.nombre : '';
    this.rol = usr !== undefined && usr.rol !== undefined ? usr.rol : -1;
  }
}
