"use client";
import * as React from "react";

import { useMediaQuery } from "~/hooks/use-media-query";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/drawer";

type DrawerDialogComboProps = {
  trigger: React.ReactNode;
  headerTitle: string;
  headerDescription?: string;
  footer?: React.ReactNode;
  drawerCancelText?: string;
  content: React.ReactNode;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

export function DrawerDialogCombo({
  trigger,
  headerTitle,
  headerDescription,
  footer,
  drawerCancelText,
  content,
  isOpen,
  setOpen,
}: DrawerDialogComboProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{headerTitle}</DialogTitle>
            {headerDescription && (
              <DialogDescription>{headerDescription}</DialogDescription>
            )}
          </DialogHeader>
          {content}
          {footer && <DialogFooter>{footer}</DialogFooter>}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={isOpen} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>{headerTitle}</DrawerTitle>
          {headerDescription && (
            <DrawerDescription>{headerDescription}</DrawerDescription>
          )}
        </DrawerHeader>
        <div className="px-4">{content}</div>
        <DrawerFooter></DrawerFooter>
        {footer && (
          <DrawerFooter className="pt-2">
            {footer}
            {drawerCancelText && (
              <DrawerClose asChild>
                <Button variant="outline">{drawerCancelText}</Button>
              </DrawerClose>
            )}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
