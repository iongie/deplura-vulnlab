import { Route } from '@angular/router';
import { authGuard, adminGuard } from './core/guards';
import { LoginComponent } from './pages/login.component';
import { DashboardComponent } from './pages/dashboard.component';
import { InvoicesComponent } from './pages/invoices.component';
import { ClientsComponent } from './pages/clients.component';
import { WebhooksComponent } from './pages/webhooks.component';
import { SettingsComponent } from './pages/settings.component';
import { AdminComponent } from './pages/admin.component';
import { AiAssistantComponent } from './pages/ai-assistant.component';

export const appRoutes: Route[] = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'invoices', component: InvoicesComponent, canActivate: [authGuard] },
  { path: 'clients', component: ClientsComponent, canActivate: [authGuard] },
  { path: 'webhooks', component: WebhooksComponent, canActivate: [authGuard] },
  { path: 'ai', component: AiAssistantComponent, canActivate: [authGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [authGuard, adminGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
