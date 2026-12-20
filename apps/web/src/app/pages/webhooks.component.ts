import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Payment Webhook Tester</h1>
        <p class="text-sm text-slate-500">Compare vulnerable V10 (unverified) vs secure FP02 (HMAC-SHA256 verified)</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-xl border border-rose-200 shadow-sm space-y-4">
          <div>
            <span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-xs font-semibold">V10 — VULNERABLE</span>
            <h2 class="text-lg font-bold text-slate-900 mt-2">POST /api/webhooks/payment</h2>
            <p class="text-xs text-slate-500 mt-1">Marks invoice PAID directly from request body with NO signature check.</p>
          </div>
          <label class="block text-xs font-medium text-slate-600">Invoice ID
            <input [(ngModel)]="invoiceId" type="number" class="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </label>
          <button (click)="sendUnverified()" class="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium cursor-pointer">
            Send Forged Webhook (No Signature)
          </button>
          @if (unverifiedResult()) {
            <pre class="p-3 rounded-lg bg-slate-900 text-rose-300 text-xs overflow-x-auto">{{ unverifiedResult() }}</pre>
          }
        </div>

        <div class="bg-white p-6 rounded-xl border border-emerald-200 shadow-sm space-y-4">
          <div>
            <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 text-xs font-semibold">FP02 — SECURE CONTROL</span>
            <h2 class="text-lg font-bold text-slate-900 mt-2">POST /api/webhooks/payment-verified</h2>
            <p class="text-xs text-slate-500 mt-1">Requires valid HMAC-SHA256 <code>x-billflow-signature</code> checked with <code>crypto.timingSafeEqual</code>.</p>
          </div>
          <label class="block text-xs font-medium text-slate-600">Signature Header (optional)
            <input [(ngModel)]="signature" placeholder="Leave empty or fake signature → 401" class="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </label>
          <button (click)="sendVerified()" class="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer">
            Test Verified Webhook
          </button>
          @if (verifiedResult()) {
            <pre class="p-3 rounded-lg bg-slate-900 text-emerald-300 text-xs overflow-x-auto">{{ verifiedResult() }}</pre>
          }
        </div>
      </div>
    </div>
  `,
})
export class WebhooksComponent {
  private readonly http = inject(HttpClient);
  invoiceId = 3;
  signature = '';
  unverifiedResult = signal('');
  verifiedResult = signal('');

  sendUnverified(): void {
    this.http
      .post(`${environment.apiUrl}/webhooks/payment`, {
        invoiceId: this.invoiceId,
        event: 'payment.succeeded',
      })
      .subscribe({
        next: (res) => this.unverifiedResult.set(JSON.stringify(res, null, 2)),
        error: (err) => this.unverifiedResult.set(JSON.stringify(err?.error || err, null, 2)),
      });
  }

  sendVerified(): void {
    const headers = this.signature
      ? new HttpHeaders({ 'x-billflow-signature': this.signature })
      : new HttpHeaders();
    this.http
      .post(
        `${environment.apiUrl}/webhooks/payment-verified`,
        { invoiceId: this.invoiceId, event: 'payment.succeeded' },
        { headers }
      )
      .subscribe({
        next: (res) => this.verifiedResult.set(JSON.stringify(res, null, 2)),
        error: (err) => this.verifiedResult.set(JSON.stringify(err?.error || err, null, 2)),
      });
  }
}
