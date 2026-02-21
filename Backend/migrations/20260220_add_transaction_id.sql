-- Migration: Add transaction_id column to payments table

ALTER TABLE payments
ADD COLUMN transaction_id VARCHAR(500) AFTER payment_status;
