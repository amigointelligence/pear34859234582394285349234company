/**
 * Pure domain logic for managing Pear Cellular plans on devices in a Pear Account.
 * Kept free of Node/server imports so it can be shared by server handlers, UI, and unit tests.
 */
import { cellularPhoneIds, isCellularPlanId, type CellularPlanId } from '@/data/cellular'

export interface DevicePlanRecord {
  serial: string
  userId: string
  /** null means the user explicitly removed the cellular plan (overrides order summary). */
  planId: CellularPlanId | null
  updatedAt: string
}

export interface ResolvedDeviceCellularPlan {
  planId: CellularPlanId
  source: 'account' | 'order'
  updatedAt?: string
}

export type DevicePlanAction = 'add' | 'change' | 'remove'

export function isCellularSupportedDevice(productId: string): boolean {
  return (cellularPhoneIds as ReadonlyArray<string>).includes(productId)
}

/** Extract an initial Pear Cellular plan id from an order line summary, if one was chosen at checkout. */
export function parsePlanFromSummary(summary: ReadonlyArray<string>): CellularPlanId | null {
  for (const entry of summary) {
    const match = /^\s*(lite|plus|max)\s+plan\b/i.exec(entry)
    if (match) {
      const id = match[1].toLowerCase()
      if (isCellularPlanId(id)) return id
    }
  }
  return null
}

/**
 * Resolve the effective Pear Cellular plan for a device.
 * Account-level records always take precedence over the plan selected at checkout,
 * so removing a plan keeps it removed across reloads.
 */
export function resolveDeviceCellularPlan(
  device: { productId: string; summary: ReadonlyArray<string> },
  record?: Pick<DevicePlanRecord, 'planId' | 'updatedAt'> | null,
): ResolvedDeviceCellularPlan | null {
  if (!isCellularSupportedDevice(device.productId)) return null
  if (record) {
    if (record.planId === null) return null
    return {
      planId: record.planId,
      source: 'account',
      updatedAt: record.updatedAt,
    }
  }
  const fromOrder = parsePlanFromSummary(device.summary)
  if (!fromOrder) return null
  return {
    planId: fromOrder,
    source: 'order',
  }
}

/** Validate a requested plan action and return the next stored planId (or null when removing). */
export function validateDevicePlanUpdate(input: {
  productId: string
  action: DevicePlanAction
  planId?: CellularPlanId | null
}): CellularPlanId | null {
  if (!isCellularSupportedDevice(input.productId)) {
    throw new Error('This device does not support Pear Cellular plans.')
  }
  if (input.action === 'remove') {
    return null
  }
  if (!input.planId || !isCellularPlanId(input.planId)) {
    throw new Error('Choose a valid Pear Cellular plan (Lite, Plus, or Max).')
  }
  return input.planId
}
