-- Run this in Supabase SQL Editor to add the stock column
alter table variantes 
add column stock integer default 0;

-- Optional: If you want to allow everyone to see stock (for future 'Out of Stock' messages)
-- The existing "Select" policy covers all columns, so no change needed there.

-- Ensure the Update policy allows changing stock
-- The existing "Authenticated users can update variants" covers row updates, so it should work.
