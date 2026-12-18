import { MessageCircle } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'

// The panel (and its form code) is only fetched when someone opens the assistant.
const ChatPanel = lazy(() =>
  import('./chat-panel').then((module) => ({ default: module.ChatPanel })),
)

/** Floating "Tanya asisten" button on every customer page. Chat errors never leave this component. */
export function ChatWidget() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        size="lg"
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 size-12 rounded-full border p-0 sm:h-10 sm:w-auto sm:px-4"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <MessageCircle aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Tanya asisten</span>
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full p-0 sm:max-w-md">
          <Suspense
            fallback={<p className="p-4 text-sm text-muted-foreground">Memuat asisten...</p>}
          >
            <ChatPanel onNavigate={() => setOpen(false)} />
          </Suspense>
        </SheetContent>
      </Sheet>
    </>
  )
}
