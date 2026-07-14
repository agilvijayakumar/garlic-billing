-- Seed admin user (password: admin123 — must change on first login)
-- BCrypt hash of "admin123" (strength 10)
INSERT INTO users (name, username, password_hash, role, active, must_change_password)
VALUES ('Administrator', 'admin', '$2a$10$Uk4dTZ6vJVQpNZ.g5tj.duqZP8fJnbxbeGwR/nD4wOm.YEwc/wOSm', 'ADMIN', TRUE, TRUE);

-- Sample garlic varieties (GST on garlic in India is generally 0% for fresh, so default to 0)
INSERT INTO varieties (name, default_gst_rate, active) VALUES
  ('Ooty Garlic',      0.00, TRUE),
  ('Chinese Garlic',   5.00, TRUE),
  ('Indian Small',     0.00, TRUE),
  ('Kashmiri Snow',    0.00, TRUE),
  ('Single Clove',     5.00, TRUE);

-- Default shop settings (owner should edit these in the Settings page)
INSERT INTO settings (id, shop_name, address, gstin, phone, default_gst_rate, bill_number_prefix, state_code)
VALUES (1, 'My Garlic Wholesale', '', '', '', 0.00, 'INV', '33');
