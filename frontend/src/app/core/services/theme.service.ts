import { Injectable, signal, effect } from '@angular/core';

export type Theme = 'light' | 'dark' | 'auto';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'ai-cms-theme';
  
  // Current theme signal
  public currentTheme = signal<Theme>('light');
  
  // Computed theme for actual application (resolves 'auto' to system preference)
  public computedTheme = signal<'light' | 'dark'>('light');
  
  // Is dark mode active
  public isDarkMode = signal(false);

  constructor() {
    // Initialize theme from localStorage or default to 'light'
    this.initializeTheme();
    
    // Watch for theme changes and apply them
    effect(() => {
      this.applyTheme(this.currentTheme());
    });
    
    // Watch for system theme changes if using 'auto'
    this.watchSystemTheme();
  }

  private initializeTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY) as Theme;
    if (savedTheme && ['light', 'dark', 'auto'].includes(savedTheme)) {
      this.currentTheme.set(savedTheme);
    } else {
      this.currentTheme.set('light');
    }
  }

  public setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    localStorage.setItem(this.THEME_KEY, theme);
  }

  public getTheme(): Theme {
    return this.currentTheme();
  }

  private applyTheme(theme: Theme): void {
    if (theme === 'auto') {
      // Use system preference
      const systemTheme = this.getSystemTheme();
      this.computedTheme.set(systemTheme);
      this.isDarkMode.set(systemTheme === 'dark');
      this.updateDocumentClasses(systemTheme);
    } else {
      // Use explicit theme
      this.computedTheme.set(theme);
      this.isDarkMode.set(theme === 'dark');
      this.updateDocumentClasses(theme);
    }
  }

  private getSystemTheme(): 'light' | 'dark' {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private watchSystemTheme(): void {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    mediaQuery.addEventListener('change', (e) => {
      if (this.currentTheme() === 'auto') {
        const newTheme = e.matches ? 'dark' : 'light';
        this.computedTheme.set(newTheme);
        this.isDarkMode.set(newTheme === 'dark');
        this.updateDocumentClasses(newTheme);
      }
    });
  }

  private updateDocumentClasses(theme: 'light' | 'dark'): void {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }

  public toggleTheme(): void {
    const current = this.currentTheme();
    if (current === 'auto') {
      // If auto, switch to explicit light/dark based on current computed theme
      const newTheme = this.computedTheme() === 'light' ? 'dark' : 'light';
      this.setTheme(newTheme);
    } else {
      // Toggle between light and dark
      const newTheme = current === 'light' ? 'dark' : 'light';
      this.setTheme(newTheme);
    }
  }

  public getThemeIcon(): string {
    const theme = this.computedTheme();
    return theme === 'dark' ? '🌙' : '☀️';
  }

  public getThemeLabel(): string {
    const theme = this.currentTheme();
    if (theme === 'auto') {
      return `Auto (${this.computedTheme()})`;
    }
    return theme === 'dark' ? 'Dark' : 'Light';
  }
}
