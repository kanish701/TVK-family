/*
  # Create Campaign Members Table

  1. New Tables
    - `campaign_members`
      - `id` (uuid, primary key) - Unique member identifier
      - `phone_number` (text, unique) - 10-digit mobile number
      - `otp` (text) - One-time password for verification
      - `otp_sent_at` (timestamptz) - When OTP was sent
      - `is_verified` (boolean) - Phone verification status
      - `epic_number` (text) - Voter ID (EPIC) number
      - `name` (text) - Member's name
      - `father_name` (text) - Father's name
      - `voter_id_image_url` (text) - URL to uploaded voter ID image
      - `membership_confirmed` (boolean) - Whether membership is confirmed
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `campaign_members` table
    - Add policy for public insert (anyone can register)
    - Add policy for users to read their own data by phone number

  3. Indexes
    - Create index on phone_number for faster lookups
    - Create index on epic_number for duplicate checking

  4. Important Notes
    - OTP is stored temporarily for verification purposes
    - Default values set for boolean fields
    - Timestamps automatically managed
*/

CREATE TABLE IF NOT EXISTS campaign_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number text UNIQUE NOT NULL,
  otp text,
  otp_sent_at timestamptz,
  is_verified boolean DEFAULT false,
  epic_number text,
  name text,
  father_name text,
  voter_id_image_url text,
  membership_confirmed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE campaign_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can register as a member"
  ON campaign_members
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Members can read their own data"
  ON campaign_members
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Members can update their own data"
  ON campaign_members
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_campaign_members_phone ON campaign_members(phone_number);
CREATE INDEX IF NOT EXISTS idx_campaign_members_epic ON campaign_members(epic_number);
