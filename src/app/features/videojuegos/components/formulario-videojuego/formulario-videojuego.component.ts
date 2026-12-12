import { Component, effect, inject, input, output } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  DatosVideojuego,
  GENEROS,
  PLATAFORMAS,
  Plataforma,
  Videojuego,
} from '../../../../core/models/videojuego.model';

/** Validador propio: la fecha debe existir y estar entre los años 1970 y 2100. */
function fechaValida(control: AbstractControl<string>): ValidationErrors | null {
  if (!control.value) {
    return null; // si está vacía, ya se encarga Validators.required
  }
  const fecha = new Date(control.value);
  const anio = fecha.getFullYear();
  return Number.isNaN(fecha.getTime()) || anio < 1970 || anio > 2100
    ? { fechaInvalida: true }
    : null;
}

/**
 * Formulario reactivo reutilizado para CREAR y EDITAR.
 * No hace peticiones HTTP: solo valida y avisa con output() cuando el usuario guarda.
 */
@Component({
  selector: 'app-formulario-videojuego',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  templateUrl: './formulario-videojuego.component.html',
  styleUrl: './formulario-videojuego.component.css',
})
export class FormularioVideojuegoComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  /** Si llega un videojuego, el formulario se completa (modo edición). Si es null, está vacío (modo alta). */
  videojuego = input<Videojuego | null>(null);
  guardando = input(false);

  guardar = output<DatosVideojuego>();
  cancelar = output<void>();

  protected readonly generos = GENEROS;
  protected readonly plataformas = PLATAFORMAS;

  protected readonly formulario = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    genero: ['', Validators.required],
    plataforma: ['', Validators.required],
    precio: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    imagen: [
      '',
      [Validators.required, Validators.maxLength(500), Validators.pattern(/^https?:\/\/\S+$/i)],
    ],
    descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    fechaLanzamiento: ['', [Validators.required, fechaValida]],
  });

  constructor() {
    // Cuando llega (o cambia) el videojuego a editar, se vuelcan sus datos en el formulario.
    effect(() => {
      const videojuego = this.videojuego();
      if (videojuego) {
        this.formulario.patchValue({
          nombre: videojuego.nombre,
          genero: videojuego.genero,
          plataforma: videojuego.plataforma,
          precio: videojuego.precio,
          imagen: videojuego.imagen,
          descripcion: videojuego.descripcion,
          fechaLanzamiento: videojuego.fechaLanzamiento,
        });
      }
    });
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched(); // muestra todos los errores pendientes
      return;
    }
    const valores = this.formulario.getRawValue();
    this.guardar.emit({
      ...valores,
      precio: Number(valores.precio),
      plataforma: valores.plataforma as Plataforma,
    });
  }

  /** Traduce el error de validación de un campo a un mensaje comprensible. */
  protected mensajeError(campo: string): string {
    const errores = this.formulario.get(campo)?.errors;
    if (!errores) {
      return '';
    }
    if (errores['required']) return 'Este campo es obligatorio.';
    if (errores['maxlength']) return `Máximo ${errores['maxlength'].requiredLength} caracteres.`;
    if (errores['minlength']) return `Mínimo ${errores['minlength'].requiredLength} caracteres.`;
    if (errores['min']) return 'El precio debe ser mayor que cero.';
    if (errores['pattern']) return 'Ingresá una URL válida que empiece con http:// o https://.';
    if (errores['fechaInvalida']) return 'Ingresá una fecha válida (entre 1970 y 2100).';
    return 'El valor ingresado no es válido.';
  }
}
