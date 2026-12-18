import { ChatWidget } from '@/features/chatbot/components/chat-widget'

import { CustomerFooter } from './customer-footer'
import { CustomerHeader } from './customer-header'
import { CONTAINER, MAIN_ID } from './customer-nav'

type CustomerLayoutProps = { children: React.ReactNode }

export function CustomerLayout({ children }: CustomerLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <CustomerHeader />
      <main id={MAIN_ID} tabIndex={-1} className={`${CONTAINER} flex-1 pb-20 outline-none sm:pb-0`}>
        {children}
      </main>
      <CustomerFooter />
      <ChatWidget />
    </div>
  )
}
