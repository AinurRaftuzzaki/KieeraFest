'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Edit3, FileText, Globe, QrCode, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import type { EventStatus } from '@prisma/client';

export function OrganizerEventActions({
  eventId,
  eventTitle,
  status,
}: {
  eventId: string;
  eventTitle: string;
  status: EventStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggleStatus() {
    setBusy(true);
    const nextStatus: EventStatus =
      status === 'published' ? 'draft' : 'published';
    try {
      await fetch(`/api/organizer/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        `Hapus event "${eventTitle}" secara permanen beserta seluruh data terkait?`
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await fetch(`/api/organizer/events/${eventId}`, { method: 'DELETE' });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={toggleStatus}
      >
        {status === 'published' ? (
          <>
            <FileText className="h-3.5 w-3.5" />
            Jadikan Draft
          </>
        ) : (
          <>
            <Globe className="h-3.5 w-3.5" />
            Publish
          </>
        )}
      </Button>

      <Link href={`/organizer/attendees?eventId=${eventId}`}>
        <Button type="button" variant="outline" size="sm">
          <Users className="h-3.5 w-3.5" />
          Peserta
        </Button>
      </Link>

      <Link href={`/organizer/check-in?eventId=${eventId}`}>
        <Button type="button" variant="outline" size="sm">
          <QrCode className="h-3.5 w-3.5" />
          Absen QR
        </Button>
      </Link>

      <Link href={`/organizer/events/${eventId}/edit`}>
        <Button type="button" variant="outline" size="sm">
          <Edit3 className="h-3.5 w-3.5" />
          Edit
        </Button>
      </Link>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={handleDelete}
        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Hapus
      </Button>
    </div>
  );
}
