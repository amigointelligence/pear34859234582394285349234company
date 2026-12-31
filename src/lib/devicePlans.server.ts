import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { CellularPlanId } from '@/data/cellular'
import type { DevicePlanRecord } from './cellularPlans'

const DEV_DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'pear-dev-data')
  : path.resolve(process.cwd(), '.dev_data')
const DEV_DEVICE_PLANS_FILE = path.join(DEV_DATA_DIR, 'device-plans.json')

let memoryDevicePlans: Array<DevicePlanRecord> | null = null

export function loadDevicePlanRecords(): Array<DevicePlanRecord> {
  if (memoryDevicePlans) return memoryDevicePlans
  try {
    if (fs.existsSync(DEV_DEVICE_PLANS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DEV_DEVICE_PLANS_FILE, 'utf-8'))
      if (Array.isArray(parsed)) {
        memoryDevicePlans = parsed.filter(
          (r): r is DevicePlanRecord =>
            r &&
            typeof r.serial === 'string' &&
            typeof r.userId === 'string' &&
            (r.planId === null || r.planId === 'lite' || r.planId === 'plus' || r.planId === 'max') &&
            typeof r.updatedAt === 'string',
        )
        return memoryDevicePlans
      }
    }
  } catch (err) {
    console.warn('[devicePlans] Failed to read file store:', err)
  }
  memoryDevicePlans = []
  return memoryDevicePlans
}

function persistDevicePlanRecords(records: Array<DevicePlanRecord>) {
  memoryDevicePlans = records
  try {
    if (!fs.existsSync(DEV_DATA_DIR)) {
      fs.mkdirSync(DEV_DATA_DIR, { recursive: true })
    }
    fs.writeFileSync(DEV_DEVICE_PLANS_FILE, JSON.stringify(records, null, 2), 'utf-8')
  } catch (err) {
    console.warn('[devicePlans] Failed to write file store:', err)
  }
}

export function getDevicePlanRecordMap(userId: string): Map<string, DevicePlanRecord> {
  const map = new Map<string, DevicePlanRecord>()
  for (const record of loadDevicePlanRecords()) {
    if (record.userId === userId) {
      map.set(record.serial, record)
    }
  }
  return map
}

export function saveDevicePlanRecord(input: {
  serial: string
  userId: string
  planId: CellularPlanId | null
}): DevicePlanRecord {
  const nowIso = new Date().toISOString()
  const records = [...loadDevicePlanRecords()]
  const existingIndex = records.findIndex(
    (r) => r.userId === input.userId && r.serial === input.serial,
  )
  const nextRecord: DevicePlanRecord = {
    serial: input.serial,
    userId: input.userId,
    planId: input.planId,
    updatedAt: nowIso,
  }
  if (existingIndex >= 0) {
    records[existingIndex] = nextRecord
  } else {
    records.push(nextRecord)
  }
  persistDevicePlanRecords(records)
  return nextRecord
}
