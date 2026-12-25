import { EventForm } from '@/components/organizer/event-form';

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-950">Buat Event Baru</h2>
        <p className="text-sm text-slate-600">
          Simpan sebagai Draft terlebih dahulu atau langsung Publish ke publik.
        </p>
      </div>
      <EventForm mode="create" />
    </div>
  );
}
