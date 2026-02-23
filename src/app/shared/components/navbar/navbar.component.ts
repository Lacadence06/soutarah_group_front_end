import { Component, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);

  isScrolled = false;
  isMobileMenuOpen = false;
  isServicesDropdownOpen = false;
  activeRoute = '';

  services = [
    { name: 'Car Rental', route: '/services/car-rental' },
    { name: 'Négoce - Import/Export', route: '/services/negoce' },
    { name: 'Technique', route: '/services/technique' },
    { name: 'Immobilier', route: '/services/immobilier' },
    { name: 'Énergies Renouvelables', route: '/services/energies-renouvelables' },
    { name: 'Agropastorale', route: '/services/agropastorale' },
  ];

  ngOnInit(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.activeRoute = event.url;
        this.isMobileMenuOpen = false;
        this.isServicesDropdownOpen = false;
      });
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    this.isScrolled = window.scrollY > 50;
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  toggleServicesDropdown(): void {
    this.isServicesDropdownOpen = !this.isServicesDropdownOpen;
  }

  isActiveRoute(route: string): boolean {
    return this.activeRoute === route || this.activeRoute.startsWith(route);
  }
}
