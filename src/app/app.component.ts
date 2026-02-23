/**
 * Root Application Component
 * Composant racine de l'application
 */
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  title = 'SOUTARAH GROUP';
  private readonly router = inject(Router);

  /** Indique si on est sur une route admin (navbar et footer cachés) */
  isAdminRoute = signal(false);

  ngOnInit(): void {
    this.updateAdminRoute(this.router.url);
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateAdminRoute(event?.url || this.router.url);
      });
  }

  private updateAdminRoute(url: string): void {
    this.isAdminRoute.set(url.startsWith('/admin'));
  }
}
