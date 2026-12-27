import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { field, mobile, requireValue } from './validation.js'

function hashSecret(secret) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(secret, salt, 64).toString('hex')
  return salt + ':' + hash
}

function matches(secret, saved) {
  if (!saved || typeof secret !== 'string') return false
  const [salt, hash] = saved.split(':')
  return timingSafeEqual(scryptSync(secret, salt, 64), Buffer.from(hash, 'hex'))
}

function newPassword(password) {
  requireValue(typeof password === 'string' && password.trim().length >= 8 && password.length <= 128,
    'رمز عبور باید بین ۸ و ۱۲۸ نویسه باشد.')
  return hashSecret(password)
}

export function currentUser(db, token) {
  const user = db.prepare(`
    SELECT id, name, phone FROM users
    JOIN sessions ON users.id = sessions.user_id
    WHERE token = ? AND expires > ?
  `).get(token, Date.now())
  return user || null
}

function startSession(db, id, oldToken, response) {
  const token = randomBytes(32).toString('hex')
  const lifetime = 7 * 24 * 60 * 60
  db.prepare('DELETE FROM sessions WHERE token = ? OR expires <= ?').run(oldToken, Date.now())
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(token, id, Date.now() + lifetime * 1000)
  response.setHeader('Set-Cookie', `mivechin_v2=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${lifetime}`)
}

export function accountAction(db, action, form, user, session, response) {
  if (action === 'register' || action === 'profile') {
    const name = field(form.name, 2, 60, 'نام')
    const phone = mobile(form.phone)
    const owner = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone)
    requireValue(!owner || (action === 'profile' && owner.id === user.id),
      'این شماره قبلاً ثبت شده است.', 409)

    if (action === 'profile') {
      db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name, phone, user.id)
    } else {
      const created = db.prepare('INSERT INTO users (name, phone, password_hash) VALUES (?, ?, ?)')
        .run(name, phone, newPassword(form.password))
      startSession(db, created.lastInsertRowid, session, response)
    }
    return {}
  }

  if (action === 'login' || action === 'reset') {
    const owner = db.prepare('SELECT * FROM users WHERE phone = ?').get(mobile(form.phone))
    if (action === 'login') {
      requireValue(matches(form.password, owner?.password_hash), 'شماره موبایل یا رمز عبور اشتباه است.')
    } else {
      requireValue(matches(form.code, owner?.recovery_hash), 'شماره موبایل یا کد بازیابی درست نیست.')
      db.prepare('UPDATE users SET password_hash = ?, recovery_hash = NULL WHERE id = ?')
        .run(newPassword(form.password), owner.id)
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(owner.id)
    }
    startSession(db, owner.id, session, response)
    return {}
  }

  if (action === 'logout') {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(session)
    response.setHeader('Set-Cookie', 'mivechin_v2=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
    return {}
  }

  if (action === 'password' || action === 'recovery') {
    const owner = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id)
    requireValue(matches(form.current, owner.password_hash), 'رمز عبور فعلی درست نیست.')
    // For an offline demo, a user can save a recovery code instead of receiving an SMS.
    if (action === 'recovery') {
      const code = randomBytes(10).toString('hex')
      db.prepare('UPDATE users SET recovery_hash = ? WHERE id = ?').run(hashSecret(code), user.id)
      return { code }
    }
    db.prepare('UPDATE users SET password_hash = ?, recovery_hash = NULL WHERE id = ?')
      .run(newPassword(form.password), user.id)
    db.prepare('DELETE FROM sessions WHERE user_id = ? AND token != ?').run(user.id, session)
    return {}
  }
}
