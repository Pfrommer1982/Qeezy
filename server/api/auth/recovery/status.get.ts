import { hasRecoveryState } from '../../../utils/recovery-session'

export default defineEventHandler((event) => {
  return { active: hasRecoveryState(event) }
})
