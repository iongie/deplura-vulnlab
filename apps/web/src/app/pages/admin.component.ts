import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { UserDto } from '@org/shared';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Admin Console</h1>
        <p class="text-sm text-slate-500">Protected only by client-side localStorage check (V02) &amp; exposes sensitive debug logs (V11)</p>
      </div>

      <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200">
          <h2 class="font-semibold text-slate-900">All Registered Users</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th class="px-4 py-3">ID</th>
                <th class="px-4 py-3">Name</th>
                <th class="px-4 py-3">Email</th>
                <th class="px-4 py-3">Role</th>
                <th class="px-4 py-3">Company</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (u of users(); track u.id) {
                <tr>
                  <td class="px-4 py-3 font-mono text-xs">{{ u.id }}</td>
                  <td class="px-4 py-3 font-medium">{{ u.name }}</td>
                  <td class="px-4 py-3 text-slate-600">{{ u.email }}</td>
                  <td class="px-4 py-3 uppercase text-xs font-semibold">{{ u.role }}</td>
                  <td class="px-4 py-3 text-slate-600">{{ u.company }}</td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="px-4 py-6 text-center text-slate-400">No users returned (admin role required on server).</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="bg-white rounded-xl border border-rose-200 shadow-sm overflow-hidden">
        <div class="px-5 py-4 border-b border-rose-100 flex justify-between items-center">
          <h2 class="font-semibold text-slate-900">Debug Logs <span class="text-xs font-normal text-rose-600">(V11: plaintext credentials &amp; tokens)</span></h2>
          <button (click)="loadLogs()" class="px-3 py-1 rounded bg-slate-900 text-white text-xs cursor-pointer">Refresh</button>
        </div>
        <pre class="p-4 bg-slate-950 text-amber-300 text-xs overflow-x-auto max-h-80">{{ logsJson() }}</pre>
      </div>
    </div>
  `,
})
export class AdminComponent implements OnInit {
  private readonly http = inject(HttpClient);
  users = signal<UserDto[]>([]);
  logsJson = signal('[]');

  ngOnInit(): void {
    this.http.get<UserDto[]>(`${environment.apiUrl}/users/admin/all`).subscribe({
      next: (data) => this.users.set(data),
      error: () => this.users.set([]),
    });
    this.loadLogs();
  }

  loadLogs(): void {
    this.http.get(`${environment.apiUrl}/debug/logs`).subscribe({
      next: (data) => this.logsJson.set(JSON.stringify(data, null, 2)),
    });
  }
}
