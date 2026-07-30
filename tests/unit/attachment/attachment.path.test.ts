import { describe, expect, it } from 'vitest'
import { buildAttachmentStoragePath } from '~/lib/attachment/attachment.path'

describe('attachment storage path generation', () => {
  it('builds inspection-level path', () => {
    expect(
      buildAttachmentStoragePath(
        {
          companyId: 'co_1',
          inspectionId: 'in_1',
          inspectionAreaId: null,
          inspectionSurfaceId: null,
        },
        'att_1',
        'jpg',
      ),
    ).toBe('co_1/in_1/att_1.jpg')
  })

  it('builds area-level path', () => {
    expect(
      buildAttachmentStoragePath(
        {
          companyId: 'co_1',
          inspectionId: 'in_1',
          inspectionAreaId: 'area_1',
          inspectionSurfaceId: null,
        },
        'att_2',
        'png',
      ),
    ).toBe('co_1/in_1/areas/area_1/att_2.png')
  })

  it('builds surface-level path', () => {
    expect(
      buildAttachmentStoragePath(
        {
          companyId: 'co_1',
          inspectionId: 'in_1',
          inspectionAreaId: 'area_1',
          inspectionSurfaceId: 'surf_1',
        },
        'att_3',
        'pdf',
      ),
    ).toBe('co_1/in_1/surfaces/surf_1/att_3.pdf')
  })
})
