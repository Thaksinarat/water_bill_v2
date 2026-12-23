export const SCHEMA = `
CREATE TABLE IF NOT EXISTS houses (
  id            INTEGER PRIMARY KEY,
  name          TEXT    NOT NULL,
  sort_order    INTEGER NOT NULL,
  exempt        INTEGER NOT NULL DEFAULT 0,  -- 1 = ยกเว้นค่าน้ำ เก็บแค่ค่าบำรุง
  active        INTEGER NOT NULL DEFAULT 1,  -- 0 = เลิกใช้น้ำ (เก็บประวัติไว้)
  start_reading INTEGER NOT NULL DEFAULT 0,
  start_month   TEXT    NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS readings (
  month    TEXT    NOT NULL,                 -- รูปแบบ 2026-12
  house_id INTEGER NOT NULL,
  prev     INTEGER NOT NULL,
  curr     INTEGER NOT NULL,
  rate     REAL    NOT NULL,                 -- เก็บราคา ณ เดือนนั้น ยอดเก่าจะไม่เปลี่ยน
  fee      REAL    NOT NULL,
  exempt   INTEGER NOT NULL,
  PRIMARY KEY (month, house_id)
);
CREATE TABLE IF NOT EXISTS months (
  month       TEXT PRIMARY KEY,
  electricity REAL
);
CREATE TABLE IF NOT EXISTS expenses (
  id     INTEGER PRIMARY KEY,
  month  TEXT NOT NULL,
  label  TEXT NOT NULL,
  amount REAL NOT NULL
);
-- ย้ายค่าไฟที่เคยบันทึกไว้ (เวอร์ชันก่อน) มาเป็นรายการค่าใช้จ่าย
INSERT INTO expenses (month, label, amount)
  SELECT month, 'ค่าไฟ', electricity FROM months WHERE electricity IS NOT NULL;
DELETE FROM months;
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`

export const DEFAULT_SETTINGS = {
  village_name: 'ประปาสวนสุราษฎร์ธานี',
  rate: 5,
  fee: 10,
  last_backup: '',
}
