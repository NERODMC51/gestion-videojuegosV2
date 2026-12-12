import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, switchMap } from 'rxjs';
import { MensajeEstadoComponent } from '../../../../shared/components/mensaje-estado/mensaje-estado.component';
import { conEstado } from '../../../../shared/utils/estado-carga';
import { OfertasService } from '../../services/ofertas.service';

@Component({
  selector: 'app-ofertas',
  imports: [
    AsyncPipe,
    CurrencyPipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MensajeEstadoComponent,
  ],
  templateUrl: './ofertas.component.html',
  styleUrl: './ofertas.component.css',
})
export class OfertasComponent {
  private readonly servicio = inject(OfertasService);

  // Si venimos desde el detalle de un videojuego, el nombre llega como ?titulo=...
  protected readonly titulo = signal(
    inject(ActivatedRoute).snapshot.queryParamMap.get('titulo') ?? '',
  );

  private readonly busqueda$ = new BehaviorSubject<string>(this.titulo());

  protected readonly estado$ = this.busqueda$.pipe(
    switchMap((texto) => conEstado(this.servicio.buscarOfertas(texto))),
  );

  protected buscar(): void {
    this.busqueda$.next(this.titulo().trim());
  }
}
