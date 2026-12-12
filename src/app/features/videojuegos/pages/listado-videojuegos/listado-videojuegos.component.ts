import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { Subject, filter, startWith, switchMap } from 'rxjs';
import { GENEROS, PLATAFORMAS, Videojuego } from '../../../../core/models/videojuego.model';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificacionService } from '../../../../core/services/notificacion.service';
import { VideojuegoService } from '../../../../core/services/videojuego.service';
import { ConfirmarDialogoComponent } from '../../../../shared/components/confirmar-dialogo/confirmar-dialogo.component';
import { MensajeEstadoComponent } from '../../../../shared/components/mensaje-estado/mensaje-estado.component';
import { EstadoCarga, conEstado } from '../../../../shared/utils/estado-carga';
import { TarjetaVideojuegoComponent } from '../../components/tarjeta-videojuego/tarjeta-videojuego.component';

@Component({
  selector: 'app-listado-videojuegos',
  imports: [
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    TarjetaVideojuegoComponent,
    MensajeEstadoComponent,
  ],
  templateUrl: './listado-videojuegos.component.html',
  styleUrl: './listado-videojuegos.component.css',
})
export class ListadoVideojuegosComponent {
  private readonly servicio = inject(VideojuegoService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly notificacion = inject(NotificacionService);
  protected readonly auth = inject(AuthService);

  protected readonly generos = GENEROS;
  protected readonly plataformas = PLATAFORMAS;

  // Filtros (signals): cada vez que cambian, "filtrados" se recalcula solo.
  protected readonly busqueda = signal('');
  protected readonly generoElegido = signal('');
  protected readonly plataformaElegida = signal('');

  // Cada vez que "recargar$" emite, se vuelve a pedir la lista a la API (switchMap).
  private readonly recargar$ = new Subject<void>();

  protected readonly estado = toSignal(
    this.recargar$.pipe(
      startWith(undefined),
      switchMap(() => conEstado(this.servicio.obtenerVideojuegos())),
    ),
    { initialValue: { cargando: true, datos: null, error: null } as EstadoCarga<Videojuego[]> },
  );

  protected readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const genero = this.generoElegido();
    const plataforma = this.plataformaElegida();

    return (this.estado().datos ?? []).filter(
      (v) =>
        (!texto || v.nombre.toLowerCase().includes(texto)) &&
        (!genero || v.genero === genero) &&
        (!plataforma || v.plataforma === plataforma),
    );
  });

  protected readonly hayFiltros = computed(
    () => !!(this.busqueda().trim() || this.generoElegido() || this.plataformaElegida()),
  );

  protected recargar(): void {
    this.recargar$.next();
  }

  protected limpiarFiltros(): void {
    this.busqueda.set('');
    this.generoElegido.set('');
    this.plataformaElegida.set('');
  }

  // --- Acciones que llegan desde la tarjeta (@Output) ---
  protected verDetalle(videojuego: Videojuego): void {
    this.router.navigate(['/videojuegos', videojuego.id]);
  }

  protected editar(videojuego: Videojuego): void {
    this.router.navigate(['/videojuegos/editar', videojuego.id]);
  }

  protected eliminar(videojuego: Videojuego): void {
    this.dialog
      .open(ConfirmarDialogoComponent, {
        data: {
          titulo: 'Eliminar videojuego',
          mensaje: `¿Seguro que querés eliminar "${videojuego.nombre}"? Esta acción no se puede deshacer.`,
          textoConfirmar: 'Eliminar',
        },
      })
      .afterClosed()
      .pipe(
        filter((confirmado) => confirmado === true),
        switchMap(() => this.servicio.eliminarVideojuego(videojuego.id)),
      )
      .subscribe({
        next: () => {
          this.notificacion.mostrar(`Se eliminó "${videojuego.nombre}".`);
          this.recargar();
        },
        error: (error: Error) => this.notificacion.mostrar(error.message),
      });
  }
}
