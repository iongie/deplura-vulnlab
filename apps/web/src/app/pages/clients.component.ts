import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ClientDto } from '@org/shared';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Clients</h1>
        <p class="text-sm text-emerald-700">False-Positive Controls: FP01 (parameterized SQL search scoped to owner) &amp; FP03 (safe auto-escaped interpolation)</p>
      </div>

      <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-center">
        <input [(ngModel)]="searchQuery" (keyup.enter)="loadClients()"
               placeholder="Search clients safely... (try SQLi: ' OR '1'='1 → returns empty)"
               class="flex-1 min-w-60 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
        <button (click)="loadClients()" class="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium cursor-pointer">Search</button>
        <button (click)="searchQuery = ''; loadClients()" class="px-3 py-2 rounded-lg border border-slate-300 text-sm cursor-pointer">Reset</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (c of clients(); track c.id) {
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="font-semibold text-slate-900">{{ c.name }}</h3>
                <p class="text-xs text-slate-500">{{ c.company }}</p>
              </div>
              <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">SAFE</span>
            </div>
            <p class="text-xs text-slate-600">{{ c.email }}</p>
            <!-- FP03 (False-Positive Control — SECURE): standard Angular interpolation auto-escapes HTML -->
            <p class="text-xs text-slate-700 p-2.5 rounded bg-slate-50 border border-slate-100">{{ c.notes }}</p>
          </div>
        } @empty {
          <div class="col-span-full p-8 text-center text-slate-400 bg-white rounded-xl border border-slate-200 text-sm">
            No matching clients found (SQL injection safely blocked by parameterized query).
          </div>
        }
      </div>
    </div>
  `,
})
export class ClientsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  clients = signal<ClientDto[]>([]);
  searchQuery = '';

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    const q = encodeURIComponent(this.searchQuery);
    const url = this.searchQuery.trim()
      ? `${environment.apiUrl}/clients?q=${q}`
      : `${environment.apiUrl}/clients`;
    this.http.get<ClientDto[]>(url).subscribe({
      next: (data) => this.clients.set(data),
    });
  }
}
