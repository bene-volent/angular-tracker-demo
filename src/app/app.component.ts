import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app">
      <header>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a>
          <a routerLink="/register" routerLinkActive="active">Register</a>
          <a routerLink="/checkout" routerLinkActive="active">Checkout</a>
          <a routerLink="/contact" routerLinkActive="active">Contact</a>
          <a routerLink="/apply" routerLinkActive="active">Job Application</a>
        </nav>
      </header>
      
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app {
      font-family: Arial, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }
    
    header {
      background: #333;
      color: white;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 30px;
    }
    
    header h1 {
      margin: 0 0 15px 0;
    }
    
    nav {
      display: flex;
      gap: 15px;
    }
    
    nav a {
      color: white;
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.1);
      transition: background 0.3s;
    }
    
    nav a:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    
    nav a.active {
      background: #4CAF50;
    }
    
    main {
      min-height: 500px;
    }
    
    footer {
      margin-top: 40px;
      padding: 20px;
      background: #f5f5f5;
      border-radius: 8px;
      text-align: center;
      color: #666;
    }
    
    .standalone-badge {
      margin-top: 10px;
      color: #4CAF50;
      font-weight: bold;
    }
  `]
})
export class AppComponent {
  title = 'Angular Tracking Demo - Standalone';
}