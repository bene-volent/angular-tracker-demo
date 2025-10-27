import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="home">
      <section class="hero">
        <img class="hero-img" src="https://picsum.photos/1200/420?random=11" alt="Shop hero" />
        <div class="hero-content">
          <h2>Welcome to the Demo Store</h2>
          <p class="lead">Explore forms, buttons, routing and API tracking — interact with the pages to see analytics in action.</p>
          <p><button class="btn">Explore features</button></p>
        </div>
      </section>

      <section id="features" class="features">
        <article class="feature-card">
          <img src="https://picsum.photos/seed/forms/600/360" alt="Forms" />
          <h3>Forms & Fields</h3>
          <p>Try the checkout, contact and registration pages. Field focus, input and blur are tracked for demo analytics.</p>
        </article>

        <article class="feature-card">
          <img src="https://picsum.photos/seed/buttons/600/360" alt="Buttons" />
          <h3>Buttons & Clicks</h3>
          <p>Buttons across pages (form and non-form) are captured — click around to see button click events.</p>
        </article>

        <article class="feature-card">
          <img src="https://picsum.photos/seed/routing/600/360" alt="Routing" />
          <h3>Routing</h3>
          <p>Navigation timing is recorded. Use the app navigation to generate route events and page views.</p>
        </article>

        <article class="feature-card">
          <img src="https://picsum.photos/seed/api/600/360" alt="API calls" />
          <h3>API Tracking</h3>
          <p>HTTP calls made by the app are intercepted and tracked with duration and status metadata.</p>
        </article>
      </section>

      <section class="quick-links">
        <h3>Quick links</h3>
        <ul>
          <li><a routerLink="/checkout">Checkout demo</a></li>
          <li><a routerLink="/contact">Contact us</a></li>
          <li><a routerLink="/register">Register</a></li>
          <li><a routerLink="/apply">Job application</a></li>
        </ul>
      </section>

      <footer class="cta">
        <p>This is a demo workspace — feel free to interact and watch the console for tracker logs.</p>
      </footer>
    </main>
  `,
  styles: [`
    .home { padding: 20px; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial; color:#222; }

    .hero { position: relative; border-radius: 10px; overflow: hidden; margin-bottom: 28px; }
    .hero-img { width:100%; height: auto; display:block; filter: contrast(0.95) brightness(0.98); }
    .hero-content { position: absolute; left: 24px; bottom: 20px; color: white; text-shadow: 0 2px 8px rgba(0,0,0,0.5); }
    .hero-content h2 { margin: 0 0 6px 0; font-size: 28px; }
    .lead { margin:0 0 8px 0; max-width: 640px; }

    .btn { background: rgba(255,255,255,0.9); color:#111; padding:8px 12px; border-radius:6px; text-decoration:none; font-weight:600; }

    .features { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; margin: 18px 0 28px; }
    .feature-card { background: white; padding: 12px; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.06); display:flex; flex-direction:column; gap:10px; }
    .feature-card img { width:100%; height:140px; object-fit:cover; border-radius:6px; }
    .feature-card h3 { margin:0; color:#1976d2; }
    .feature-card p { margin:0; color:#444; font-size:14px; }

    .quick-links { margin: 8px 0 20px; background:#fafafa; padding:12px; border-radius:8px; border:1px solid #eee; }
    .quick-links h3 { margin:0 0 8px 0; }
    .quick-links ul { margin:0; padding-left:18px; }
    .quick-links li { margin:6px 0; }

    .cta { text-align:center; padding:18px; border-radius:8px; background:#e8f4ff; color:#0b57a4; margin-top:20px; }
  `]
})
export class HomeComponent {}