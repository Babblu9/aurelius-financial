-- Aurelius Financial Advisory - Database Schema & Seed Data

CREATE TABLE IF NOT EXISTS clients (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  relationship_manager TEXT
);

CREATE TABLE IF NOT EXISTS portfolios (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id),
  portfolio_value BIGINT,
  risk_profile TEXT,
  last_review DATE
);

CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id),
  total_amount BIGINT,
  paid_amount BIGINT,
  pending_amount BIGINT,
  due_date DATE
);

CREATE TABLE IF NOT EXISTS meetings (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES clients(id),
  date DATE,
  time TEXT,
  advisor TEXT
);

-- Seed clients
INSERT INTO clients (id, name, phone, email, relationship_manager) VALUES
  (1, 'Rajesh Kumar',   '+91 9876543210', 'rajesh@email.com', 'Priya Sharma'),
  (2, 'Anjali Reddy',   '+91 9876543211', 'anjali@email.com', 'Rahul Verma'),
  (3, 'Vamshi Krishna', '+91 9876543212', 'vamshi@email.com', 'Priya Sharma'),
  (4, 'Arjun Patel',    '+91 9876543213', 'arjun@email.com',  'Sneha Gupta'),
  (5, 'Suresh Rao',     '+91 9876543214', 'suresh@email.com', 'Rahul Verma')
ON CONFLICT (id) DO NOTHING;

-- Seed portfolios (values stored in whole rupees)
INSERT INTO portfolios (id, client_id, portfolio_value, risk_profile, last_review) VALUES
  (1, 1, 2450000, 'Moderate',     '2026-05-20'),
  (2, 2, 1275000, 'Conservative', '2026-06-01'),
  (3, 3, 3820000, 'Aggressive',   '2026-05-15'),
  (4, 4,  840000, 'Moderate',     '2026-06-10'),
  (5, 5, 5200000, 'Conservative', '2026-04-25')
ON CONFLICT (id) DO NOTHING;

-- Seed invoices
INSERT INTO invoices (id, client_id, total_amount, paid_amount, pending_amount, due_date) VALUES
  (1, 1,  50000,  50000,      0, '2026-03-31'),
  (2, 2,  75000,  50000,  25000, '2026-07-01'),
  (3, 3, 120000, 120000,      0, '2026-05-15'),
  (4, 4,  40000,  20000,  20000, '2026-06-30'),
  (5, 5,  90000,  90000,      0, '2026-04-30')
ON CONFLICT (id) DO NOTHING;

-- Seed meetings
INSERT INTO meetings (id, client_id, date, time, advisor) VALUES
  (1, 1, '2026-06-25', '11:00 AM', 'Priya Sharma'),
  (2, 2, '2026-06-26', '03:00 PM', 'Rahul Verma'),
  (3, 3, '2026-06-28', '10:00 AM', 'Priya Sharma')
ON CONFLICT (id) DO NOTHING;
