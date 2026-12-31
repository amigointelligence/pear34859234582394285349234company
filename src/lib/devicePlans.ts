import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { requireAccount } from './account'
import {
  validateDevicePlanUpdate,
  type ResolvedDeviceCellularPlan,
} from './cellularPlans'

const updateDevicePlanInput = z.object({
  serial: z.string().trim().min(1).max(40),
  action: z.enum(['add', 'change', 'remove']),
  planId: z.enum(['lite', 'plus', 'max']).nullable().optional(),
})

export const updateDevicePlanFn = createServerFn({ method: 'POST' })
  .middleware([requireAccount])
  .validator(updateDevicePlanInput)
  .handler(
    async ({
      context,
      data,
    }): Promise<{ ok: true; serial: string; cellularPlan: ResolvedDeviceCellularPlan | null }> => {
      const { getAccountUserDevices } = await import('./account')
      const { saveDevicePlanRecord } = await import('./devicePlans.server')

      const devices = await getAccountUserDevices(context.user)
      const target = devices.find((d) => d.serial === data.serial)
      if (!target) {
        throw new Error('That device could not be found in your Pear Account.')
      }

      const nextPlanId = validateDevicePlanUpdate({
        productId: target.productId,
        action: data.action,
        planId: data.planId ?? null,
      })

      const saved = saveDevicePlanRecord({
        serial: data.serial,
        userId: context.user.id,
        planId: nextPlanId,
      })

      return {
        ok: true,
        serial: data.serial,
        cellularPlan: nextPlanId
          ? { planId: nextPlanId, source: 'account', updatedAt: saved.updatedAt }
          : null,
      }
    },
  )
