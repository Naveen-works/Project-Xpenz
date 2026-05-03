-- Xpenz Database Dummy Data Script
-- Run this script to populate the database with test records for all features.
-- IMPORTANT: Make sure to run this on an empty/recreated database to avoid ID conflicts,
-- or use TRUNCATE CASCADE if tables exist.

-- =========================================================
-- 1. CLEANUP EXISTING DATA (Optional)
-- =========================================================
TRUNCATE TABLE 
    user_scores, expense_splits, group_expenses, group_members, expense_groups, 
    recurring_expenses, budgets, expenses, categories, users RESTART IDENTITY CASCADE;

-- =========================================================
-- 2. USERS
-- Password for all users is: password123 (BCrypt hashed)
-- =========================================================
INSERT INTO users (id, name, email, password, role, created_at) VALUES 
(1, 'Alice Smith', 'alice@test.com', '$2b$12$2dQI5MDXK8Zgg4IdzTGu7uWyt5JAyhjbSaWvm6EXsr.XzJphw8CaC', 'USER', NOW()),
(2, 'Bob Johnson', 'bob@test.com', '$2b$12$uuxYDe6QXIrRo1DQubXEOuPiwDvMIF./jkIYk3TBdH9MGriD4ogAq', 'USER', NOW()),
(3, 'Charlie Brown', 'charlie@test.com', '$2b$12$BHjSBY.6TGWd4PQ3HW7lEuaxMGoawCbiF8ggjsS3UIsWX3vXliV6u', 'USER', NOW());

-- =========================================================
-- 3. CATEGORIES
-- Categories are global in this application
-- =========================================================
INSERT INTO categories (id, name, icon, color) VALUES 
(1, 'Food & Dining', 'Utensils', '#ef4444'),
(2, 'Transportation', 'Car', '#596475ff'),
(3, 'Housing & Rent', 'Home', '#10b981'),
(4, 'Entertainment', 'Film', '#8b5cf6'),
(5, 'Travel', 'Plane', '#f59e0b');

-- =========================================================
-- 4. EXPENSES (Multi-currency & historical for AI/Score)
-- Populating last 6 months for Alice to test AI forecasting
-- =========================================================
-- Current Month (Assume May 2026 for this dataset, adjust if needed)
INSERT INTO expenses (id, amount, original_amount, currency, exchange_rate, description, date, user_id, category_id, created_at) VALUES 
-- Month - 5
(1, 1200.00, 1200.00, 'USD', 1.0000, 'December Rent', CURRENT_DATE - INTERVAL '150 days', 1, 3, NOW()),
(2, 450.00, 450.00, 'USD', 1.0000, 'Groceries', CURRENT_DATE - INTERVAL '145 days', 1, 1, NOW()),
(3, 100.00, 100.00, 'USD', 1.0000, 'Gas', CURRENT_DATE - INTERVAL '140 days', 1, 2, NOW()),

-- Month - 4
(4, 1200.00, 1200.00, 'USD', 1.0000, 'January Rent', CURRENT_DATE - INTERVAL '120 days', 1, 3, NOW()),
(5, 500.00, 500.00, 'USD', 1.0000, 'Groceries & Dining out', CURRENT_DATE - INTERVAL '115 days', 1, 1, NOW()),
(6, 120.00, 120.00, 'USD', 1.0000, 'Uber rides', CURRENT_DATE - INTERVAL '110 days', 1, 2, NOW()),

-- Month - 3
(7, 1200.00, 1200.00, 'USD', 1.0000, 'February Rent', CURRENT_DATE - INTERVAL '90 days', 1, 3, NOW()),
(8, 480.00, 480.00, 'USD', 1.0000, 'Supermarket', CURRENT_DATE - INTERVAL '85 days', 1, 1, NOW()),
(9, 200.00, 200.00, 'USD', 1.0000, 'Concert Tickets', CURRENT_DATE - INTERVAL '80 days', 1, 4, NOW()),

-- Month - 2
(10, 1200.00, 1200.00, 'USD', 1.0000, 'March Rent', CURRENT_DATE - INTERVAL '60 days', 1, 3, NOW()),
(11, 460.00, 460.00, 'USD', 1.0000, 'Groceries', CURRENT_DATE - INTERVAL '55 days', 1, 1, NOW()),
(12, 110.00, 110.00, 'USD', 1.0000, 'Gasoline', CURRENT_DATE - INTERVAL '50 days', 1, 2, NOW()),
(13, 850.00, 800.00, 'EUR', 1.0625, 'Trip to Paris (Flight)', CURRENT_DATE - INTERVAL '45 days', 1, 5, NOW()), -- Foreign currency

-- Month - 1
(14, 1200.00, 1200.00, 'USD', 1.0000, 'April Rent', CURRENT_DATE - INTERVAL '30 days', 1, 3, NOW()),
(15, 520.00, 520.00, 'USD', 1.0000, 'Groceries & Restaurants', CURRENT_DATE - INTERVAL '25 days', 1, 1, NOW()),
(16, 130.00, 130.00, 'USD', 1.0000, 'Train Pass', CURRENT_DATE - INTERVAL '20 days', 1, 2, NOW()),

-- Current Month (This week anomalies)
(17, 1200.00, 1200.00, 'USD', 1.0000, 'May Rent', CURRENT_DATE - INTERVAL '2 days', 1, 3, NOW()),
(18, 950.00, 950.00, 'USD', 1.0000, 'Luxury Dinner (Anomaly!)', CURRENT_DATE - INTERVAL '1 days', 1, 1, NOW()), -- Spiking food to test anomaly
(19, 65.00, 50.00, 'GBP', 1.3000, 'London Souvenirs', CURRENT_DATE, 1, 5, NOW());

-- =========================================================
-- 5. BUDGETS
-- =========================================================
INSERT INTO budgets (id, amount, month, year, user_id, category_id) VALUES 
-- Overall budget for current month
(1, 3000.00, EXTRACT(MONTH FROM CURRENT_DATE), EXTRACT(YEAR FROM CURRENT_DATE), 1, NULL),
-- Category budget for Food
(2, 600.00, EXTRACT(MONTH FROM CURRENT_DATE), EXTRACT(YEAR FROM CURRENT_DATE), 1, 1),
-- Category budget for Housing
(3, 1500.00, EXTRACT(MONTH FROM CURRENT_DATE), EXTRACT(YEAR FROM CURRENT_DATE), 1, 3);

-- =========================================================
-- 6. RECURRING EXPENSES
-- =========================================================
INSERT INTO recurring_expenses (id, description, amount, currency, day_of_month, active, user_id, category_id) VALUES 
(1, 'Netflix Subscription', 15.99, 'USD', 15, true, 1, 4),
(2, 'Gym Membership', 45.00, 'USD', 1, true, 1, NULL),
(3, 'Spotify', 9.99, 'USD', 10, false, 1, 4);

-- =========================================================
-- 7. GROUP EXPENSES & SPLITS
-- =========================================================
-- Create a Group
INSERT INTO expense_groups (id, name, description, created_by, created_at) VALUES 
(1, 'Summer Trip 2026', 'Expenses for the beach house', 1, NOW());

-- Add Members (Alice, Bob, Charlie)
INSERT INTO group_members (id, group_id, user_id, joined_at) VALUES 
(1, 1, 1, NOW()),
(2, 1, 2, NOW()),
(3, 1, 3, NOW());

-- Group Expenses
-- Alice pays $300 for Airbnb
INSERT INTO group_expenses (id, group_id, paid_by, amount, description, date) VALUES 
(1, 1, 1, 300.00, 'Airbnb Booking', CURRENT_DATE - INTERVAL '10 days');

-- Splits for Airbnb (Everyone owes $100. Alice is settled)
INSERT INTO expense_splits (id, group_expense_id, user_id, share_amount, settled) VALUES 
(1, 1, 1, 100.00, true),
(2, 1, 2, 100.00, false),
(3, 1, 3, 100.00, false);

-- Bob pays $150 for Groceries
INSERT INTO group_expenses (id, group_id, paid_by, amount, description, date) VALUES 
(2, 1, 2, 150.00, 'Beach Groceries', CURRENT_DATE - INTERVAL '5 days');

-- Splits for Groceries (Everyone owes $50. Bob is settled)
INSERT INTO expense_splits (id, group_expense_id, user_id, share_amount, settled) VALUES 
(4, 2, 1, 50.00, false),
(5, 2, 2, 50.00, true),
(6, 2, 3, 50.00, false);

-- (This means Alice owes Bob $50, but Bob owes Alice $100. Net: Bob owes Alice $50.
-- Charlie owes Alice $100 and Bob $50. The debt simplification algorithm will handle this.)

-- =========================================================
-- 8. USER SCORES (History)
-- =========================================================
INSERT INTO user_scores (id, user_id, score, budget_score, consistency_score, category_score, badges, month, year, calculated_at) VALUES 
(1, 1, 85, 40, 22, 23, '["Consistent Saver 💰", "Within Budget ✅"]', EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '2 months'), EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '2 months'), NOW()),
(2, 1, 92, 40, 30, 22, '["Budget Master 🏆", "3-Month Streak 🔥"]', EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 months'), EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '1 months'), NOW());

-- Ensure Sequence ID generators are updated so new inserts don't fail
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));
SELECT setval('expenses_id_seq', (SELECT MAX(id) FROM expenses));
SELECT setval('budgets_id_seq', (SELECT MAX(id) FROM budgets));
SELECT setval('recurring_expenses_id_seq', (SELECT MAX(id) FROM recurring_expenses));
SELECT setval('expense_groups_id_seq', (SELECT MAX(id) FROM expense_groups));
SELECT setval('group_members_id_seq', (SELECT MAX(id) FROM group_members));
SELECT setval('group_expenses_id_seq', (SELECT MAX(id) FROM group_expenses));
SELECT setval('expense_splits_id_seq', (SELECT MAX(id) FROM expense_splits));
SELECT setval('user_scores_id_seq', (SELECT MAX(id) FROM user_scores));

-- DONE
