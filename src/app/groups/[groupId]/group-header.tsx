'use client'

import { GroupTabs } from '@/app/groups/[groupId]/group-tabs'
import { ShareButton } from '@/app/groups/[groupId]/share-button'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/use-toast'
import { useActiveUser } from '@/lib/hooks'
import { trpc } from '@/trpc/client'
import { Loader2, LockKeyhole } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useCurrentGroup } from './current-group-context'

export const GroupHeader = () => {
  const { isLoading, groupId, group } = useCurrentGroup()
  const t = useTranslations('Groups')
  const { toast } = useToast()
  const activeUserId = useActiveUser(groupId)
  const utils = trpc.useUtils()
  const { mutateAsync, isPending } = trpc.groups.setClosed.useMutation()

  const toggleClosed = async () => {
    if (!group) return

    try {
      await mutateAsync({
        groupId,
        closed: group.closedAt === null,
        participantId: activeUserId ?? undefined,
      })
      await utils.groups.get.invalidate({ groupId })
      await utils.groups.activities.invalidate()
    } catch {
      toast({
        description: t('groupStatusError'),
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="flex flex-col justify-between gap-3">
      <h1 className="font-bold text-2xl">
        <Link href={`/groups/${groupId}`}>
          {isLoading ? (
            <Skeleton className="mt-1.5 mb-1.5 h-5 w-32" />
          ) : (
            <div className="flex">{group.name}</div>
          )}
        </Link>
      </h1>

      {group && (
        <div className="flex flex-col gap-2">
          {group.closedAt && (
            <div
              role="status"
              data-testid="closed-group-banner"
              className="flex items-center gap-2 rounded-md border border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100"
            >
              <LockKeyhole className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('closedBanner')}</span>
            </div>
          )}
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant={group.closedAt ? 'secondary' : 'outline'}
              data-testid="toggle-group-closed"
              onClick={toggleClosed}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t(group.closedAt ? 'reopenGroup' : 'closeGroup')}
            </Button>
          </div>
        </div>
      )}

      <div className="flex gap-2 justify-between">
        <GroupTabs groupId={groupId} />
        {group && <ShareButton group={group} />}
      </div>
    </div>
  )
}
