-- The database of the admin panel and the booking desk. Safe to run again: it only adds what is missing.
CREATE TABLE IF NOT EXISTS site (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS history (version INTEGER PRIMARY KEY, data TEXT NOT NULL, at INTEGER NOT NULL, who TEXT NOT NULL, what TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS people (id INTEGER PRIMARY KEY, name TEXT NOT NULL, login TEXT NOT NULL UNIQUE, role TEXT NOT NULL CHECK (role IN ('owner', 'staff')), salt TEXT NOT NULL, hash TEXT NOT NULL, made INTEGER NOT NULL, seen INTEGER);
CREATE TABLE IF NOT EXISTS links (hash TEXT PRIMARY KEY, role TEXT, name TEXT NOT NULL, person INTEGER, ends INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, person INTEGER NOT NULL, ends INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tries (who TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS tries_who ON tries (who, at);
CREATE TABLE IF NOT EXISTS bookings (ref TEXT PRIMARY KEY, made INTEGER NOT NULL, status TEXT NOT NULL CHECK (status IN ('Request', 'Confirmed', 'Cancelled')), arrive TEXT NOT NULL, leave TEXT NOT NULL, room TEXT NOT NULL, units INTEGER NOT NULL, guests INTEGER NOT NULL, total INTEGER NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, wa TEXT NOT NULL, lang TEXT NOT NULL, more TEXT NOT NULL, guest_sent INTEGER NOT NULL DEFAULT 0, hostel_sent INTEGER NOT NULL DEFAULT 0, who TEXT, changed INTEGER);
CREATE INDEX IF NOT EXISTS bookings_leave ON bookings (leave, made);
CREATE TABLE IF NOT EXISTS pictures (ref TEXT PRIMARY KEY, media TEXT NOT NULL DEFAULT '', made INTEGER NOT NULL DEFAULT 0, chat TEXT NOT NULL DEFAULT '', asked INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL DEFAULT '', error TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS pictures_chat ON pictures (chat);
CREATE INDEX IF NOT EXISTS bookings_wa ON bookings (wa, made);
CREATE TABLE IF NOT EXISTS keep (k TEXT PRIMARY KEY, v TEXT NOT NULL);
INSERT OR IGNORE INTO site VALUES (1, 0, '{}');
INSERT OR IGNORE INTO history VALUES (0, '{}', unixepoch() * 1000, 'Palace Hostel', '["The website as it was first built"]');
INSERT OR IGNORE INTO keep VALUES ('secret', lower(hex(randomblob(32))));
