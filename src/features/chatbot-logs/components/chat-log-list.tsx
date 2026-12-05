import { MessageSquareOff } from 'lucide-react'
import { useCallback } from 'react'

import { EmptyState } from '@/components/common/empty-state'
import { ErrorState } from '@/components/common/error-state'
import { FormField } from '@/components/common/form-field'
import { NativeSelect } from '@/components/common/native-select'
import { PageHeader } from '@/components/common/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  ACTION_LABEL,
  CHATBOT_ACTIONS,
  CHATBOT_SOURCES,
  SOURCE_LABEL,
} from '@/features/chatbot-logs/copy'
import { useChatLogsQuery } from '@/features/chatbot-logs/queries'
import { cn } from '@/lib/utils'

import { ChatLogItem } from './chat-log-item'
import { ChatLogSearch } from './chat-log-search'

import type { ChatbotAction, ChatbotSource } from '@/lib/api/types'

const PER_PAGE = 20

export type ChatLogSearchParams = {
  cari?: string | undefined
  aksi?: ChatbotAction | undefined
  sumber?: ChatbotSource | undefined
  dari?: string | undefined
  sampai?: string | undefined
  halaman?: number | undefined
}

type ChatLogListProps = {
  search: ChatLogSearchParams
  onSearchChange: (next: ChatLogSearchParams) => void
}

export function ChatLogList({ search, onSearchChange }: ChatLogListProps) {
  const page = search.halaman ?? 1
  const reversed =
    search.dari !== undefined && search.sampai !== undefined && search.sampai < search.dari
  const query = useChatLogsQuery({
    q: search.cari,
    action: search.aksi,
    source: search.sumber,
    // A reversed range would only earn a 422; the form says so instead.
    date_from: reversed ? undefined : search.dari,
    date_to: reversed ? undefined : search.sampai,
    page,
    per_page: PER_PAGE,
  })

  /** Any filter change starts again from the first page. */
  const filter = useCallback(
    (next: Partial<ChatLogSearchParams>) =>
      onSearchChange({ ...search, ...next, halaman: undefined }),
    [search, onSearchChange],
  )
  const onSearchText = useCallback(
    (text: string) => filter({ cari: text.trim() || undefined }),
    [filter],
  )

  const filtered =
    search.cari !== undefined ||
    search.aksi !== undefined ||
    search.sumber !== undefined ||
    search.dari !== undefined ||
    search.sampai !== undefined

  const meta = query.data?.meta
  const items = query.data?.data ?? []

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Riwayat chatbot"
        description="Pertanyaan pelanggan yang dijawab asisten di website, terbaru di atas. Nomor HP di pertanyaan sudah disamarkan."
      />

      <section aria-label="Saring riwayat" className="space-y-4">
        <ChatLogSearch key={search.cari ?? ''} value={search.cari ?? ''} onChange={onSearchText} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="chat-log-action" label="Tindakan asisten">
            {(control) => (
              <NativeSelect
                {...control}
                value={search.aksi ?? ''}
                onChange={(event) =>
                  filter({ aksi: (event.target.value || undefined) as ChatbotAction | undefined })
                }
              >
                <option value="">Semua tindakan</option>
                {CHATBOT_ACTIONS.map((action) => (
                  <option key={action} value={action}>
                    {ACTION_LABEL[action]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </FormField>
          <FormField id="chat-log-source" label="Sumber jawaban">
            {(control) => (
              <NativeSelect
                {...control}
                value={search.sumber ?? ''}
                onChange={(event) =>
                  filter({ sumber: (event.target.value || undefined) as ChatbotSource | undefined })
                }
              >
                <option value="">Semua sumber</option>
                {CHATBOT_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {SOURCE_LABEL[source]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </FormField>
          <FormField id="chat-log-from" label="Dari tanggal">
            {(control) => (
              <Input
                {...control}
                type="date"
                className="h-11"
                value={search.dari ?? ''}
                onChange={(event) => filter({ dari: event.target.value || undefined })}
              />
            )}
          </FormField>
          <FormField
            id="chat-log-to"
            label="Sampai tanggal"
            error={reversed ? 'Tanggal akhir tidak boleh sebelum tanggal awal' : undefined}
          >
            {(control) => (
              <Input
                {...control}
                type="date"
                className="h-11"
                value={search.sampai ?? ''}
                onChange={(event) => filter({ sampai: event.target.value || undefined })}
              />
            )}
          </FormField>
        </div>
        {filtered ? (
          <Button type="button" variant="outline" onClick={() => onSearchChange({})}>
            Hapus semua filter
          </Button>
        ) : null}
      </section>

      {query.isPending ? (
        <div className="space-y-2" aria-busy="true" aria-label="Memuat riwayat chatbot">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-28 w-full" />
          ))}
        </div>
      ) : null}
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : null}

      {query.isSuccess && items.length === 0 ? (
        <EmptyState
          icon={<MessageSquareOff className="size-6" aria-hidden />}
          title={filtered ? 'Tidak ada yang cocok' : 'Belum ada riwayat'}
          description={
            filtered
              ? 'Coba ubah atau hapus filter.'
              : 'Pertanyaan yang dijawab asisten di website akan muncul di sini.'
          }
        />
      ) : null}

      {items.length > 0 && meta ? (
        <div
          className={cn('space-y-4', query.isPlaceholderData && 'opacity-60')}
          aria-live="polite"
        >
          <ul
            className="overflow-hidden rounded-lg border border-border"
            aria-label="Riwayat chatbot"
          >
            {items.map((log) => (
              <ChatLogItem key={log.id} log={log} />
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground tabular-nums">
              Menampilkan {(meta.page - 1) * meta.per_page + 1} -{' '}
              {(meta.page - 1) * meta.per_page + items.length} dari {meta.total}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={meta.page <= 1}
                onClick={() => onSearchChange({ ...search, halaman: meta.page - 1 })}
              >
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={meta.page >= meta.total_pages}
                onClick={() => onSearchChange({ ...search, halaman: meta.page + 1 })}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
