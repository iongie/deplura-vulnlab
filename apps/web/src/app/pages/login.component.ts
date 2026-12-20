import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-[calc(100vh-37px)] flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-indigo-50">
      <div class="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-extrabold">BF</div>
          <div>
            <h1 class="text-xl font-bold text-slate-900">Sign in to BillFlow</h1>
            <p class="text-xs text-slate-500">OWASP Top 10 Micro-SaaS Vulnerability Lab</p>
          </div>
        </div>

        @if (error()) {
          <div class="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {{ error() }}
          </div>
        }

        <form (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input [(ngModel)]="email" name="email" type="email" required
                   class="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
                   placeholder="alice@billflow.io" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input [(ngModel)]="password" name="password" type="password" required
                   class="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
                   placeholder="••••••••" />
          </div>
          <button type="submit" [disabled]="loading()"
                  class="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition cursor-pointer disabled:opacity-60">
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <div class="mt-6 pt-6 border-t border-slate-200">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Quick-Login Demo Accounts</p>
          <div class="grid grid-cols-1 gap-2">
            <button (click)="quickLogin('alice@billflow.io', 'alice123')"
                    class="w-full px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-left text-xs flex justify-between items-center cursor-pointer">
              <span><strong>Alice Wijaya</strong> (alice&#64;billflow.io)</span>
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">User</span>
            </button>
            <button (click)="quickLogin('bob@billflow.io', 'bob123')"
                    class="w-full px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-left text-xs flex justify-between items-center cursor-pointer">
              <span><strong>Bob Santoso</strong> (bob&#64;billflow.io)</span>
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">User</span>
            </button>
            <button (click)="quickLogin('admin@billflow.io', 'admin123')"
                    class="w-full px-3 py-2 rounded-lg border border-amber-200 bg-amber-50/50 hover:bg-amber-50 text-left text-xs flex justify-between items-center cursor-pointer">
              <span><strong>Admin BillFlow</strong> (admin&#64;billflow.io)</span>
              <span class="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-medium">Admin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = 'alice@billflow.io';
  password = '';
  loading = signal(false);
  error = signal('');

  quickLogin(email: string, password: string): void {
    this.email = email;
    this.password = password;
    this.submit();
  }

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Login failed');
      },
    });
  }
}
