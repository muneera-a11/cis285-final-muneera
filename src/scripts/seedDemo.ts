import 'dotenv/config'
import { prisma } from '@/lib/prisma'

const groupId = 'final-demo'
const closedAt = new Date('2026-12-01T00:00:00.000Z')

const participants = [
  { id: 'final-demo-alice', name: 'Alice' },
  { id: 'final-demo-bob', name: 'Bob' },
  { id: 'final-demo-charlie', name: 'Charlie' },
]

const expenses = [
  {
    id: 'final-demo-groceries',
    title: 'Groceries before closing',
    amount: 8250,
    categoryId: 9,
    paidById: 'final-demo-alice',
    expenseDate: new Date('2026-11-25T00:00:00.000Z'),
  },
  {
    id: 'final-demo-dinner',
    title: 'Farewell dinner',
    amount: 12600,
    categoryId: 8,
    paidById: 'final-demo-bob',
    expenseDate: new Date('2026-11-27T00:00:00.000Z'),
  },
  {
    id: 'final-demo-transit',
    title: 'Group transit passes',
    amount: 5400,
    categoryId: 29,
    paidById: 'final-demo-charlie',
    expenseDate: new Date('2026-11-29T00:00:00.000Z'),
  },
]

async function main() {
  await prisma.group.upsert({
    where: { id: groupId },
    create: {
      id: groupId,
      name: 'Feature F1 Demo (Closed)',
      currency: '$',
      currencyCode: 'USD',
      closedAt,
    },
    update: {
      name: 'Feature F1 Demo (Closed)',
      currency: '$',
      currencyCode: 'USD',
      closedAt,
    },
  })

  for (const participant of participants) {
    await prisma.participant.upsert({
      where: { id: participant.id },
      create: { ...participant, groupId },
      update: { name: participant.name, groupId },
    })
  }

  for (const expense of expenses) {
    const paidFor = participants.map(({ id }) => ({
      participantId: id,
      shares: 1,
    }))
    const expenseData = {
      ...expense,
      groupId,
      isReimbursement: false,
      recurrenceRule: 'NONE' as const,
    }

    await prisma.expense.upsert({
      where: { id: expense.id },
      create: {
        ...expenseData,
        paidFor: { createMany: { data: paidFor } },
      },
      update: {
        ...expenseData,
        paidFor: {
          deleteMany: {},
          createMany: { data: paidFor },
        },
      },
    })
  }

  console.log(
    `Seeded demo group ${groupId} with ${participants.length} participants and ${expenses.length} expenses.`,
  )
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed demo group:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
