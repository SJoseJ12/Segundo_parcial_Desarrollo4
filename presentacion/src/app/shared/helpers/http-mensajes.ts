export type OperacionCrud = 'crear' | 'modificar' | 'eliminar';

export interface MensajeResultado {
  icono: string;
  titulo: string;
  texto: string;
}

export function obtenerMensajeResultado(
  operacion: OperacionCrud,
  status: number,
  entidad: string
): MensajeResultado {
  if (operacion === 'crear') {
    switch (status) {
      case 201:
        return {
          icono: 'check_circle',
          titulo: 'Registro creado',
          texto: `${entidad} creado correctamente (201).`
        };
      case 400:
        return {
          icono: 'warning',
          titulo: 'Solicitud inválida',
          texto: 'No se pudo crear: falta idUsuario o los datos son inválidos (400).'
        };
      case 409:
        return {
          icono: 'error',
          titulo: 'Conflicto',
          texto: 'El idUsuario o el correo ya existe en el sistema (409).'
        };
    }
  }

  if (operacion === 'modificar') {
    switch (status) {
      case 200:
        return {
          icono: 'check_circle',
          titulo: 'Registro actualizado',
          texto: `${entidad} modificado correctamente (200).`
        };
      case 204:
        return {
          icono: 'info',
          titulo: 'Sin cambios',
          texto: 'El registro no existe o no hubo cambios (204).'
        };
      case 400:
        return {
          icono: 'warning',
          titulo: 'Solicitud inválida',
          texto: 'El cuerpo enviado no contiene campos válidos (400).'
        };
      case 409:
        return {
          icono: 'error',
          titulo: 'Conflicto',
          texto: 'El correo indicado ya existe en el sistema (409).'
        };
    }
  }

  if (operacion === 'eliminar') {
    switch (status) {
      case 200:
        return {
          icono: 'check_circle',
          titulo: 'Registro eliminado',
          texto: `${entidad} eliminado correctamente (200).`
        };
      case 204:
        return {
          icono: 'info',
          titulo: 'No encontrado',
          texto: 'El registro que intenta eliminar no existe (204).'
        };
    }
  }

  return {
    icono: 'error',
    titulo: 'Error en la operación',
    texto: `Ocurrió un error al procesar la solicitud (código ${status}).`
  };
}
