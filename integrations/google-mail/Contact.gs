// Standalone web app owned by Genesis. Use MailApp so this cannot read Gmail.
const INBOX = 'aws.genesistsu@gmail.com'

function reply_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON)
}

function isSigned_(payload, signature) {
  const key = PropertiesService.getScriptProperties().getProperty('CONTACT_SCRIPT_SECRET')
  if (!key || key.length < 32 || typeof signature !== 'string' || signature.length !== 44) return false
  const mac = Utilities.computeHmacSha256Signature(payload, key, Utilities.Charset.UTF_8)
  const expected = Utilities.base64Encode(mac)
  let difference = 0
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ signature.charCodeAt(i)
  return difference === 0
}

function doPost(event) {
  try {
    const raw = event && event.postData && event.postData.contents
    if (!raw || raw.length > 32768) return reply_(false)
    const { payload, signature } = JSON.parse(raw)
    if (typeof payload !== 'string' || !isSigned_(payload, signature)) return reply_(false)

    const { id, sentAt, probe, name, email, subject, message } = JSON.parse(payload)
    if (!Number.isSafeInteger(sentAt) || Math.abs(Date.now() - sentAt) > 120000) return reply_(false)
    if (probe === true) return reply_(MailApp.getRemainingDailyQuota() > 0)
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return reply_(false)
    const line = (value, max) => typeof value === 'string' && value.trim().length > 0 &&
      value.length <= max && !/[\u0000-\u001f\u007f\u2028\u2029]/.test(value)
    if (!line(name, 100) || !line(subject, 150) || !line(email, 150) ||
        !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
        typeof message !== 'string' || !message.trim() || message.length > 2000) return reply_(false)

    const lock = LockService.getScriptLock()
    if (!lock.tryLock(3000)) return reply_(false)
    try {
      const cache = CacheService.getScriptCache()
      if (cache.get(id)) return reply_(false)
      cache.put(id, '1', 300)
    } finally {
      lock.releaseLock()
    }
    MailApp.sendEmail({
      to: INBOX,
      replyTo: email,
      name: 'Genesis Website',
      subject: '[Contact] ' + subject,
      body: message + '\n\nFrom: ' + name + ' <' + email + '>',
    })
    return reply_(true)
  } catch {
    // Never include the payload, address or provider exception in the response.
    return reply_(false)
  }
}
