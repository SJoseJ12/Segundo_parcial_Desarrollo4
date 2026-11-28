import { required, RootFieldContext, SchemaPath, validate } from '@angular/forms/signals';

export function requeridoTexto(field: SchemaPath<string>, message: string): void {
  required(field, { message });
  validate(field, (ctx: RootFieldContext<string>) =>
    ctx.value().trim().length > 0 ? null : { kind: 'blank', message }
  );
}
