'use client'

import { Button } from '@/components/ui/button'
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Sheet,
} from '@/components/ui/sheet'
import { NewBotForm } from './new-bot-form'
import { useState } from 'react'

export function NewBotSheet() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="bg-orange-500 hover:bg-orange-600">Add New Bot</Button>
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
