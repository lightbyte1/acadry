"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { AnimatePresence, motion } from "framer-motion";
import { Bot } from "lucide-react";
import Link from "next/link";
import React from "react";

export default function AskAiTutor() {
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  const SIDEBAR_ANIMATION_MS = 200;

  const [showCard, setShowCard] = React.useState(!isCollapsed);
  const [showIcon, setShowIcon] = React.useState(isCollapsed);

  React.useEffect(() => {
    if (!isCollapsed) {
      setShowIcon(false);
      const timeout = setTimeout(() => setShowCard(true), SIDEBAR_ANIMATION_MS);
      return () => clearTimeout(timeout);
    } else {
      setShowCard(false);
      const timeout = setTimeout(() => setShowIcon(true), SIDEBAR_ANIMATION_MS);
      return () => clearTimeout(timeout);
    }
  }, [isCollapsed]);

  return (
    <>
      {/* Collapsed state - icon button */}
      <AnimatePresence initial={false}>
        {showIcon && (
          <motion.div
            key="ask-ai-icon"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2, ease: [0.2, 0.1, 0.2, 1] }}
          >
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip={{
                    side: "right",
                    align: "center",
                    children: (
                      <div className="space-y-1">
                        <div className="font-medium">Ask AI Tutor</div>
                        <div className="text-xs opacity-80">
                          Get instant help with any topic
                        </div>
                      </div>
                    ),
                  }}
                >
                  <Link href="#">
                    <Bot className="size-4" />
                    <span className="sr-only">Ask AI Tutor</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded state - full card */}
      <AnimatePresence initial={false}>
        {showCard && (
          <motion.div
            key="ask-ai-card"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.2, 0.1, 0.2, 1] }}
          >
            <Card className="bg-card mx-2 mb-2 rounded-3xl border p-4! shadow-none dark:ring-0">
              <div className="flex flex-col gap-3">
                <Bot className="size-5" />
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-foreground mb-0.5 text-sm font-medium">
                      Ask AI Tutor
                    </div>
                    <div className="text-muted-foreground dark:text-muted-foreground text-xs leading-relaxed">
                      Get instant help with any topic
                    </div>
                  </div>
                </div>
                <Link href="#">
                  <Button size="sm" className="w-full">
                    Ask a question
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
