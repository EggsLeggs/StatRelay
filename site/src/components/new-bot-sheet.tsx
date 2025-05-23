'use client'

import { Button } from '@/components/ui/button'
import { SheetTrigger, SheetContent, SheetHeader, SheetTitle, Sheet } from '@/components/ui/sheet'
import { NewBotForm } from './new-bot-form'
import { useState } from 'react'
import { Plus } from '@phosphor-icons/react/dist/csr/Plus'

export function NewBotSheet() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="lg">
          <Plus className="mr-1 min-h-[22px] min-w-[22px]" weight="regular" />{' '}
          <span>Add New Bot</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="min-w-[700px]">
        {/* TODO make the width change properly */}
        <SheetHeader>
          <SheetTitle className="mb-4">Add New Bot</SheetTitle>
          <NewBotForm />
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}
