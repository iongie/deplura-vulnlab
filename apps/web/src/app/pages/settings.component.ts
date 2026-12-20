import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Workspace Settings</h1>
        <p class="text-sm text-slate-500">Demonstrates V02 (Mass Assignment privilege escalation) &amp; V08 (lodash&#64;4.17.15 _.merge)</p>
      </div>

      <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <label class="block">
            <span class="text-slate-600 font-medium">Display Name</span>
            <input [(ngModel)]="name" class="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300" />
          </label>
          <label class="block">
            <span class="text-slate-600 font-medium">Company</span>
            <input [(ngModel)]="company" class="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300" />
          </label>
        </div>

        <div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
          <p><strong>V02 Mass Assignment Demo:</strong> Current role is <code>{{ auth.currentUser()?.role }}</code>. The backend accepts arbitrary body fields via <code>lodash.merge(user, body)</code>.</p>
          <button (click)="save(true)" class="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-medium cursor-pointer">
            Send PATCH /api/users/profile with &#123; role: "admin" &#125;
          </button>
        </div>

        <div class="flex gap-3">
          <button (click)="save(false)" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer">
            Save Profile
          </button>
          <a routerLink="/admin" class="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50">
            Open Admin Console
          </a>
        </div>

        @if (message()) {
          <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
            {{ message() }}
          </div>
        }
      </div>
    </div>
  `,
})
export class SettingsComponent {
  protected readonly auth = inject(AuthService);

  name = this.auth.currentUser()?.name || '';
  company = this.auth.currentUser()?.company || '';
  message = signal('');

  save(escalate: boolean): void {
    const payload = escalate
      ? { name: this.name, company: this.company, role: 'admin' as const }
      : { name: this.name, company: this.company };
    this.auth.updateProfile(payload).subscribe({
      next: (user) =>
        this.message.set(`Profile updated. Role is now "${user.role}".`),
    });
  }
}
