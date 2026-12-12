import { AbstractControl, FormGroupDirective, NgForm, ValidationErrors } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';

/** Validador de grupo: los campos "clave" y "confirmar" deben tener el mismo valor. */
export function clavesIguales(grupo: AbstractControl): ValidationErrors | null {
  const clave = grupo.get('clave')?.value;
  const confirmar = grupo.get('confirmar')?.value;
  return clave && confirmar && clave !== confirmar ? { clavesDistintas: true } : null;
}

/** Hace que el campo "confirmar" se marque en rojo cuando las contraseñas no coinciden. */
export class ConfirmacionMatcher implements ErrorStateMatcher {
  isErrorState(control: AbstractControl | null, form: FormGroupDirective | NgForm | null): boolean {
    return !!(control && control.touched && (control.invalid || form?.hasError('clavesDistintas')));
  }
}
