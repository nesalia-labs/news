"use client"

import Link from "next/link"
import { Eclipse, FileText, CheckCircle, Globe } from "lucide-react"
import { AuthButtons } from "@/components/auth/auth-buttons"

export function AppHeader() {
  return (
    <header className="border-b">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <Eclipse className="size-6" />
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/drafts" className="flex items-center gap-2 text-sm hover:text-primary">
              <FileText className="size-4" />
              Drafts
            </Link>
            <Link href="/approved" className="flex items-center gap-2 text-sm hover:text-primary">
              <CheckCircle className="size-4" />
              Approved
            </Link>
            <Link href="/published" className="flex items-center gap-2 text-sm hover:text-primary">
              <Globe className="size-4" />
              Published
            </Link>
          </nav>
        </div>
        <AuthButtons />
      </div>
    </header>
  )
}