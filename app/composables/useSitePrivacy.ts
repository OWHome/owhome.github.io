export function useSitePrivacy() {
  const { metrikaId, privacyOperator, privacyEmail } = useRuntimeConfig().public
  const operator = String(privacyOperator).trim()
  const email = String(privacyEmail).trim()
  const id = String(metrikaId).trim()
  const configured =
    /^[1-9]\d*$/.test(id) &&
    Number.isSafeInteger(Number(id)) &&
    operator &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  return { operator, email, counterId: configured ? Number(id) : null }
}
