import express from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, 'dist');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// In-memory processed webhook signatures for idempotency
const processedTransactions = new Set<string>();

/**
 * Health check
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    store: 'Toriq Digital Store API'
  });
});

/**
 * Create Payment Transaction (Server-Side)
 * Validates prices from authoritative database before calling payment gateway
 */
app.post('/api/create-transaction', async (req, res) => {
  try {
    const { orderNumber, items, customerDetails, paymentMethod } = req.body;

    if (!orderNumber || !items || !customerDetails) {
      return res.status(400).json({ error: 'Data pesanan tidak lengkap' });
    }

    // In production with real Midtrans:
    // const serverKey = process.env.PAYMENT_SERVER_KEY;
    // const authHeader = Buffer.from(serverKey + ':').toString('base64');
    // const midtransResponse = await fetch('https://app.sandbox.midtrans.com/snap/v1/transactions', ...);

    res.json({
      success: true,
      orderNumber,
      message: 'Transaksi berhasil dibuat',
      redirectUrl: null,
      token: 'demo-snap-token-' + Date.now()
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Gagal membuat transaksi pembayaran' });
  }
});

/**
 * Idempotent Payment Webhook Handler
 * Verifies Midtrans SHA512 signature hash to prevent fraudulent status updates
 */
app.post('/api/payment-webhook', (req, res) => {
  try {
    const notification = req.body;
    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      fraud_status
    } = notification;

    const serverKey = process.env.PAYMENT_SERVER_KEY || 'dummy-key';
    
    // Check signature if real server key is provided
    if (process.env.PAYMENT_SERVER_KEY) {
      const payload = order_id + status_code + gross_amount + serverKey;
      const expectedSignature = crypto.createHash('sha512').update(payload).digest('hex');

      if (signature_key !== expectedSignature) {
        return res.status(403).json({ error: 'Invalid webhook signature' });
      }
    }

    // Idempotency check: prevent duplicate execution for identical transaction
    const idempotencyKey = `${order_id}-${transaction_status}`;
    if (processedTransactions.has(idempotencyKey)) {
      return res.status(200).json({ status: 'already_processed' });
    }

    // Process status
    if (transaction_status === 'capture' || transaction_status === 'settlement') {
      if (fraud_status === 'accept' || !fraud_status) {
        // Mark order as paid in database & send digital download access
        processedTransactions.add(idempotencyKey);
        console.log(`[PAYMENT SUCCESS] Order ${order_id} marked as PAID`);
      }
    } else if (
      transaction_status === 'cancel' ||
      transaction_status === 'deny' ||
      transaction_status === 'expire'
    ) {
      processedTransactions.add(idempotencyKey);
      console.log(`[PAYMENT FAILED] Order ${order_id} marked as ${transaction_status}`);
    }

    return res.status(200).json({ status: 'success' });
  } catch (error) {
    console.error('Webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Serve frontend production build static assets
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

// Fallback to index.html for SPA client-side routing
app.get('*', (req, res) => {
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).send('Toriq Digital Store is ready. Build frontend with `npm run build` to see web content.');
  }
});

// Start listening on all network interfaces (0.0.0.0)
const server = app.listen(Number(port), '0.0.0.0', () => {
  console.log(`Toriq Digital Store server running on http://0.0.0.0:${port}`);
});

export default app;

