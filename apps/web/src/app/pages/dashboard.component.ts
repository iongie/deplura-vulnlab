import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { DashboardStatsDto } from '@org/shared';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p class="text-sm text-slate-500">Overview of your workspace billing & recent invoices</p>
        </div>
        <a routerLink="/invoices" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition">
          + New Invoice
        </a>
      </div>

      @if (stats(); as s) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p class="text-xs font-medium text-slate-500 uppercase">Total Invoices</p>
            <p class="text-3xl font-bold text-slate-900 mt-1">{{ s.totalInvoices }}</p>
          </div>
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p class="text-xs font-medium text-slate-500 uppercase">Paid Revenue</p>
            <p class="text-3xl font-bold text-emerald-600 mt-1">\${{ s.paidRevenue | number:'1.0-2' }}</p>
          </div>
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p class="text-xs font-medium text-slate-500 uppercase">Pending / Overdue</p>
            <p class="text-3xl font-bold text-amber-600 mt-1">{{ s.pendingCount }}</p>
          </div>
          <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p class="text-xs font-medium text-slate-500 uppercase">Clients</p>
            <p class="text-3xl font-bold text-indigo-600 mt-1">{{ s.clientsCount }}</p>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 class="font-semibold text-slate-900">Recent Invoices</h2>
            <a routerLink="/invoices" class="text-xs font-medium text-indigo-600 hover:underline">View all</a>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th class="px-5 py-3">Number</th>
                  <th class="px-5 py-3">Title</th>
                  <th class="px-5 py-3">Client</th>
                  <th class="px-5 py-3">Total</th>
                  <th class="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (inv of s.recentInvoices; track inv.id) {
                  <tr class="hover:bg-slate-50">
                    <td class="px-5 py-3 font-mono text-xs text-slate-600">{{ inv.invoiceNumber }}</td>
                    <td class="px-5 py-3 font-medium text-slate-900">{{ inv.title }}</td>
                    <td class="px-5 py-3 text-slate-600">{{ inv.clientName }}</td>
                    <td class="px-5 py-3 font-semibold">\${{ inv.totalAmount | number:'1.2-2' }}</td>
                    <td class="px-5 py-3">
                      <span class="px-2 py-0.5 rounded-full text-xs font-semibold"
                            [class]="inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : inv.status === 'OVERDUE' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'">
                        {{ inv.status }}
                      </span>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="px-5 py-6 text-center text-slate-400">No invoices yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      } @else {
        <div class="p-8 text-center text-slate-400 text-sm">Loading workspace stats...</div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly http = inject(HttpClient);
  stats = signal<DashboardStatsDto | null>(null);

  ngOnInit(): void {
    this.http.get<DashboardStatsDto>(`${environment.apiUrl}/dashboard/stats`).subscribe({
      next: (data) => this.stats.set(data),
    });
  }
}
