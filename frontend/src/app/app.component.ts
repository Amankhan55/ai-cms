import { Component, inject, signal } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { HeaderComponent } from './shared/components/header/header.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, SidebarComponent, RouterOutlet, ToastComponent],
  template: `
    <div class="min-h-screen transition-colors duration-300" [class]="themeService.isDarkMode() ? 'dark' : 'light'">
      @if (!isAuthRoute()) {
        <app-header />
        <div class="pt-16">
          <app-sidebar />
          <main class="flex-1 ml-64 overflow-y-auto h-[calc(100vh-4rem)] transition-colors duration-300">
            <router-outlet />
          </main>
        </div>
      } @else {
        <router-outlet />
      }
      
      <!-- Toast Notifications -->
      <app-toast />
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AppComponent {
  private router = inject(Router);
  public themeService = inject(ThemeService);

  isAuthRoute = signal(false);

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.isAuthRoute.set(event.url.startsWith('/auth'));
    });
  }
}
