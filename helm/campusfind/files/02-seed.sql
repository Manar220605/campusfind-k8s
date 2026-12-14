-- Optional demo rows. Loaded with: npm run db:seed
-- Only inserts when the items table is empty, so it never creates duplicates.

USE campusfind;

INSERT INTO items (name, description, type, location, date, contact_info, status)
SELECT * FROM (
  SELECT 'Black Backpack' AS name, 'Black Nike backpack with a laptop inside and a blue keychain.' AS description,
         'Lost' AS type, 'Library, 2nd floor' AS location, CURDATE() - INTERVAL 3 DAY AS date,
         'ali.hassan@student.edu' AS contact_info, 'Active' AS status
  UNION ALL
  SELECT 'Student ID Card', 'Card found near the cafeteria entrance. Name starts with "S".',
         'Found', 'Main Cafeteria', CURDATE() - INTERVAL 2 DAY, 'Security desk, Building A', 'Active'
  UNION ALL
  SELECT 'Silver Water Bottle', 'Stainless steel bottle with university sticker.',
         'Lost', 'Sports Hall', CURDATE() - INTERVAL 6 DAY, '+000 555 0101', 'Resolved'
  UNION ALL
  SELECT 'Car Keys (Toyota)', 'Set of keys with a red leather tag.',
         'Found', 'Parking Lot B', CURDATE() - INTERVAL 1 DAY, 'lostandfound@campus.edu', 'Active'
) AS demo
WHERE NOT EXISTS (SELECT 1 FROM items);
