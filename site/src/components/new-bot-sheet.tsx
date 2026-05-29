'use client'

import { SheetContent, SheetHeader, SheetTitle, Sheet } from '@/components/ui/sheet'
import { NewBotForm } from './new-bot-form'

type Props = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function NewBotSheet({ open, onOpenChange }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="min-w-[700px]">
        <SheetHeader>
          <SheetTitle className="mb-4">Add New Bot</SheetTitle>
          <NewBotForm />
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}
