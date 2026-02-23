-- Migration: Add 'overdue' status to consultation_status enum
-- Date: 2026-01-26
-- Feature: #230 - Overdue detection for consultations

-- Add 'overdue' to the consultation_status enum
ALTER TYPE consultation_status ADD VALUE IF NOT EXISTS 'overdue';
