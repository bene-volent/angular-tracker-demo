import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/user-registration/user-registration.component').then(m => m.UserRegistrationComponent)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./features/checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/contact-us/contact-us.component').then(m => m.ContactUsComponent)
  },
  {
    path: 'apply',
    loadComponent: () => import('./features/job-application/job-application.component').then(m => m.JobApplicationComponent)
  }
];