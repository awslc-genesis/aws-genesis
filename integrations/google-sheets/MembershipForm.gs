// Optional spreadsheet trigger for the membership Google Form. Install beside
// Code.gs in the same project so both entry points share validation and a lock.
const MEMBERSHIP_RESPONSES = 'Membership responses'

function importMembershipResponse(event) {
  if (!event || !event.range || !Array.isArray(event.values)) {
    throw new Error('Use the spreadsheet’s On form submit trigger.')
  }
  const source = event.range.getSheet()
  if (source.getName() !== MEMBERSHIP_RESPONSES) return
  const book = source.getParent()
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')
  if (id !== book.getId() || !book.getSheetByName(SHEET_NAME)) {
    throw new Error('Check the membership workbook binding and Applications tab.')
  }

  // Google writes a typed date in column A. Avoid parsing localized strings
  // from event.values or replacing the original submission time on retries.
  const submitted = source.getRange(event.range.getRow(), 1).getValue()
  if (!(submitted instanceof Date) || !Number.isFinite(submitted.getTime())) {
    throw new Error('Expected a Google Forms timestamp in column A.')
  }
  const headings = source.getRange(1, 1, 1, event.values.length).getValues()[0]
  const member = membershipAnswers_(headings, event.values)
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const applications = getSheet()
    // Persisted timestamps survive retries, restarts and cache expiration.
    const count = applications.getLastRow() - 1
    if (count > 0) {
      const times = applications.getRange(2, 1, count, 1).getValues()
      const duplicate = times.some(([time], index) => {
        if (!(time instanceof Date) || time.getTime() !== submitted.getTime()) return false
        const email = applications.getRange(index + 2, 5).getValue()
        return String(email).trim().toLowerCase() === member.email.toLowerCase()
      })
      if (duplicate) return
    }
    const { name, college, year, email, facebook, department, reason } = member
    applications.appendRow([submitted, ...[name, college, year, email, facebook, department, reason].map(asText)])
    SpreadsheetApp.flush()
  } finally {
    lock.releaseLock()
  }
}

function membershipAnswers_(headings, values) {
  function answer(...titles) {
    const indexes = []
    headings.forEach((heading, index) => {
      if (titles.includes(String(heading).trim())) indexes.push(index)
    })
    if (indexes.length !== 1) throw new Error('Expected one Google Forms column for ' + titles[0])
    return String(values[indexes[0]] || '').trim()
  }
  const facebook = answer('Facebook link', 'Facebook')
  const member = {
    name: answer('Name'),
    college: answer('College'),
    year: answer('Year'),
    email: answer('Email', 'Email Address'),
    facebook: /^https?:\/\//i.test(facebook) ? facebook : 'https://' + facebook,
    department: 'N/A (Member only)',
    reason: answer('Reason to join'),
  }
  if (facebook.length > 250 || !isValid(member) || CLOSED_DEPARTMENTS.includes(member.department)) {
    throw new Error('Check the membership answers and registration settings.')
  }
  return member
}
