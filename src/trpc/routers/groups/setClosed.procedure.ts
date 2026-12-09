import { setGroupClosed } from '@/lib/api'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const setGroupClosedProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      closed: z.boolean(),
      participantId: z.string().optional(),
    }),
  )
  .mutation(async ({ input: { groupId, closed, participantId } }) => {
    const group = await setGroupClosed(groupId, closed, participantId)
    return { closedAt: group.closedAt }
  })
