import { describe, expect, it } from 'vitest'
import { DEMO_DATA, DEMO_IDS } from '../../../prisma/seed.constants'

describe('development seed constants', () => {
  it('defines one demo company, owner user, and membership relation', () => {
    expect(DEMO_IDS.company).toBeTruthy()
    expect(DEMO_IDS.user).toBeTruthy()
    expect(DEMO_IDS.membership).toBeTruthy()
    expect(DEMO_DATA.company.name).toBe('Demo Schildersbedrijf')
    expect(DEMO_DATA.company.slug).toBe('demo-schildersbedrijf')
    expect(DEMO_DATA.company.email).toBe('demo@qeezy.dev')
    expect(DEMO_DATA.user.authUserId).toBeTruthy()
    expect(DEMO_DATA.company.country).toBe('NL')
  })

  it('defines stable demo inspection ids for development seed', () => {
    expect(DEMO_IDS.inspectionDraft).toBe('demo_inspection_qeezy_dev01')
    expect(DEMO_IDS.inspectionReady).toBe('demo_inspection_qeezy_dev02')
    expect(DEMO_IDS.inspectionAreaDraft).toBeTruthy()
    expect(DEMO_IDS.inspectionWallSurface).toBeTruthy()
    expect(DEMO_IDS.inspectionCeilingSurface).toBeTruthy()
    expect(DEMO_IDS.inspectionDoorDeduction).toBeTruthy()
    expect(DEMO_DATA.inspections.draft.title).toBe('Werkopname woning')
    expect(DEMO_DATA.inspections.ready.title).toBe('Werkopname kantoor')
  })
})
