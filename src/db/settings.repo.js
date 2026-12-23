import { query, run, transaction } from './database.js'

export function getSettings () {
  const map = Object.fromEntries(query('SELECT key, value FROM settings').map((r) => [r.key, r.value]))
  return {
    villageName: map.village_name,
    rate: Number(map.rate),
    fee: Number(map.fee),
    lastBackup: map.last_backup,
  }
}

export const setSetting = (key, value) =>
  run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, String(value)])

export const saveSettings = ({ villageName, rate, fee }) =>
  transaction(() => {
    setSetting('village_name', villageName)
    setSetting('rate', rate)
    setSetting('fee', fee)
  })
