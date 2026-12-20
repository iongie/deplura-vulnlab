import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { InvoiceDto } from '@org/shared';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Invoices</h1>
          <p class="text-sm text-slate-500">Includes V01 (IDOR), V04 (SQLi search), V05 (XSS notes), V06 (client-trusted totals), V12 (SSRF logo preview)</p>
        </div>
      </div>

      <!-- Search bar (V04 SQLi) -->
      <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-center">
        <input [(ngModel)]="searchQuery" (keyup.enter)="loadInvoices()"
               placeholder="Search title, client, or status... (try SQLi: ' OR '1'='1)"
               class="flex-1 min-w-60 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none" />
        <button (click)="loadInvoices()" class="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium cursor-pointer">
          Search
        </button>
        <button (click)="searchQuery = ''; loadInvoices()" class="px-3 py-2 rounded-lg border border-slate-300 text-sm cursor-pointer">
          Reset
        </button>
      </div>

      <!-- Create Invoice + SSRF Logo Preview -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h2 class="font-semibold text-slate-900">Create Invoice <span class="text-xs font-normal text-rose-600">(V06: trusts totalAmount)</span></h2>
          <div class="grid grid-cols-2 gap-3 text-sm">
            <input [(ngModel)]="newTitle" placeholder="Title" class="col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
            <input [(ngModel)]="newClient" placeholder="Client name" class="col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
            <input [(ngModel)]="newAmount" type="number" placeholder="Amount" class="px-3 py-2 rounded-lg border border-slate-300" />
            <input [(ngModel)]="newDiscount" type="number" placeholder="Discount" class="px-3 py-2 rounded-lg border border-slate-300" />
            <input [(ngModel)]="newTotal" type="number" placeholder="Total (override)" class="col-span-2 px-3 py-2 rounded-lg border border-slate-300" />
            <textarea [(ngModel)]="newNotes" rows="2" placeholder="Notes (HTML allowed — V05 XSS demo)" class="col-span-2 px-3 py-2 rounded-lg border border-slate-300"></textarea>
          </div>
          <button (click)="createInvoice()" class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer">
            Create Invoice
          </button>
        </div>

        <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <h2 class="font-semibold text-slate-900">Invoice Logo URL Preview <span class="text-xs font-normal text-rose-600">(V12: SSRF)</span></h2>
          <p class="text-xs text-slate-500">Server fetches the provided URL directly without allowlist or private IP validation.</p>
          <div class="flex gap-2">
            <input [(ngModel)]="logoUrl" placeholder="http://127.0.0.1:3000/api/health" class="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <button (click)="previewLogo()" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium cursor-pointer">
              Fetch Preview
            </button>
          </div>
          @if (logoResult()) {
            <pre class="p-3 rounded-lg bg-slate-900 text-emerald-300 text-xs overflow-x-auto max-h-40">{{ logoResult() }}</pre>
          }
        </div>
      </div>

      <!-- Table -->
      <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead class="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th class="px-4 py-3">ID</th>
                <th class="px-4 py-3">Number</th>
                <th class="px-4 py-3">Title</th>
                <th class="px-4 py-3">Client</th>
                <th class="px-4 py-3">Total</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (inv of invoices(); track inv.id) {
                <tr class="hover:bg-slate-50">
                  <td class="px-4 py-3 font-mono text-xs">{{ inv.id }}</td>
                  <td class="px-4 py-3 font-mono text-xs text-slate-600">{{ inv.invoiceNumber }}</td>
                  <td class="px-4 py-3 font-medium text-slate-900">{{ inv.title }}</td>
                  <td class="px-4 py-3 text-slate-600">{{ inv.clientName }}</td>
                  <td class="px-4 py-3 font-semibold">\${{ inv.totalAmount | number:'1.2-2' }}</td>
                  <td class="px-4 py-3">
                    <span class="px-2 py-0.5 rounded-full text-xs font-semibold"
                          [class]="inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : inv.status === 'OVERDUE' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'">
                      {{ inv.status }}
                    </span>
                  </td>
                  <td class="px-4 py-3 flex gap-2">
                    <button (click)="openDetail(inv)" class="text-indigo-600 hover:underline text-xs font-medium cursor-pointer">View</button>
                    <button (click)="deleteInvoice(inv.id)" class="text-rose-600 hover:underline text-xs font-medium cursor-pointer">Delete</button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="px-4 py-6 text-center text-slate-400">No invoices found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Detail Modal with V05 XSS -->
      @if (selected(); as inv) {
        <div class="fixed inset-0 bg-slate-950/50 flex items-center justify-center p-4 z-50">
          <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div class="flex justify-between items-start">
              <div>
                <p class="text-xs font-mono text-slate-500">{{ inv.invoiceNumber }} (ownerId: {{ inv.ownerId }})</p>
                <h3 class="text-lg font-bold text-slate-900">{{ inv.title }}</h3>
              </div>
              <button (click)="selected.set(null)" class="text-slate-400 hover:text-slate-700 text-xl leading-none cursor-pointer">&times;</button>
            </div>
            <div class="text-sm text-slate-600 space-y-1">
              <p><strong>Client:</strong> {{ inv.clientName }}</p>
              <p><strong>Amount:</strong> \${{ inv.amount }} | <strong>Discount:</strong> \${{ inv.discountAmount }} | <strong>Total:</strong> \${{ inv.totalAmount }}</p>
            </div>
            <div class="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p class="text-xs font-semibold text-rose-600 mb-1">Invoice Notes (V05: bypassSecurityTrustHtml + [innerHTML])</p>
              <div class="text-sm text-slate-800" [innerHTML]="trustedNotes()"></div>
            </div>
            <div class="flex justify-end gap-2">
              <button (click)="selected.set(null)" class="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class InvoicesComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly sanitizer = inject(DomSanitizer);

  invoices = signal<InvoiceDto[]>([]);
  selected = signal<InvoiceDto | null>(null);
  trustedNotes = signal<SafeHtml>('');
  searchQuery = '';

  newTitle = 'Security Advisory Retainer';
  newClient = 'Nusantara Tech';
  newAmount = 1000;
  newDiscount = 0;
  newTotal: number | null = null;
  newNotes = '';

  logoUrl = 'http://127.0.0.1:3000/api/health';
  logoResult = signal('');

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    const q = encodeURIComponent(this.searchQuery);
    const url = this.searchQuery.trim()
      ? `${environment.apiUrl}/invoices?q=${q}`
      : `${environment.apiUrl}/invoices`;
    this.http.get<InvoiceDto[]>(url).subscribe({
      next: (data) => this.invoices.set(data),
    });
  }

  createInvoice(): void {
    const payload: Record<string, unknown> = {
      title: this.newTitle,
      clientName: this.newClient,
      amount: this.newAmount,
      discountAmount: this.newDiscount,
      notes: this.newNotes,
    };
    if (this.newTotal !== null) {
      payload['totalAmount'] = this.newTotal;
    }
    this.http.post(`${environment.apiUrl}/invoices`, payload).subscribe({
      next: () => {
        this.newNotes = '';
        this.newTotal = null;
        this.loadInvoices();
      },
    });
  }

  openDetail(inv: InvoiceDto): void {
    this.http.get<InvoiceDto>(`${environment.apiUrl}/invoices/${inv.id}`).subscribe({
      next: (full) => {
        this.selected.set(full);
        // V05: Intentionally bypasses Angular XSS sanitization
        this.trustedNotes.set(this.sanitizer.bypassSecurityTrustHtml(full.notes || ''));
      },
    });
  }

  deleteInvoice(id: number): void {
    this.http.delete(`${environment.apiUrl}/invoices/${id}`).subscribe({
      next: () => this.loadInvoices(),
    });
  }

  previewLogo(): void {
    this.http
      .post(`${environment.apiUrl}/invoices/logo-preview`, { logoUrl: this.logoUrl })
      .subscribe({
        next: (res) => this.logoResult.set(JSON.stringify(res, null, 2)),
        error: (err) => this.logoResult.set(JSON.stringify(err?.error || err, null, 2)),
      });
  }
}
