"use client";

import { useState, useTransition } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AvatarImage } from "@/components/AvatarImage";
import { createEvent, setEventRsvp } from "@/app/actions/hub";
import { uploadImage } from "@/lib/upload";
import type { Member, RsvpStatus } from "@/lib/types";

export type HubEvent = {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  notes: string;
  imageUrl: string | null;
  hostName: string;
  rsvps: { userId: string; status: RsvpStatus }[];
};

const RSVP_BUTTONS: { status: RsvpStatus; label: string }[] = [
  { status: "in", label: "In" },
  { status: "maybe", label: "Maybe" },
  { status: "out", label: "Out" },
];

export function EventsSection({
  events,
  members,
  currentUserId,
}: {
  events: HubEvent[];
  members: Member[];
  currentUserId: string;
}) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState<Date | undefined>();
  const [time, setTime] = useState("18:00");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const memberById = new Map(members.map((m) => [m.id, m]));

  function resetForm() {
    setTitle("");
    setDay(undefined);
    setTime("18:00");
    setLocation("");
    setNotes("");
    setFile(null);
    setFileInputKey((k) => k + 1); // a new key clears the file input
  }

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!day) {
      setError("Pick a date on the calendar.");
      return;
    }

    startTransition(async () => {
      // Combine the picked day and time in the user's local time zone.
      const [hours, minutes] = time.split(":").map(Number);
      const when = new Date(day);
      when.setHours(hours, minutes, 0, 0);

      let imagePath: string | null = null;
      if (file) {
        const upload = await uploadImage(file, `${currentUserId}/events`);
        if ("error" in upload) {
          setError(upload.error);
          return;
        }
        imagePath = upload.path;
      }

      const result = await createEvent({
        title,
        eventDate: when.toISOString(),
        location,
        notes,
        imagePath,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      resetForm();
      setShowForm(false);
    });
  }

  function handleRsvp(eventId: string, status: RsvpStatus) {
    startTransition(async () => {
      setError(null);
      const result = await setEventRsvp({ eventId, status });
      if (result.error) setError(result.error);
    });
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Events</h2>
          <p className="text-sm text-neutral-400">Upcoming hangouts. Tap In, Maybe, or Out.</p>
        </div>
        <Button variant="outline" onClick={() => setShowForm((s) => !s)}>
          {showForm ? "Cancel" : "New event"}
        </Button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4 md:grid-cols-[auto_1fr]"
        >
          <div className="hub-calendar w-fit rounded-lg border border-neutral-800 bg-neutral-900 p-2">
            <DayPicker
              mode="single"
              selected={day}
              onSelect={setDay}
              disabled={{ before: new Date() }}
            />
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="eventTitle">Title</Label>
              <Input
                id="eventTitle"
                required
                maxLength={80}
                placeholder="Saturday braai"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eventTime">Time</Label>
                <Input
                  id="eventTime"
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eventLocation">Location</Label>
                <Input
                  id="eventLocation"
                  maxLength={120}
                  placeholder="Thabo's place"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="eventNotes">Notes</Label>
              <Textarea
                id="eventNotes"
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="eventImage">Image (optional)</Label>
              <Input
                key={fileInputKey}
                id="eventImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <p className="text-xs text-neutral-500">
              {day ? `Date: ${day.toDateString()}` : "Pick a date on the calendar."}
            </p>
            <Button
              type="submit"
              disabled={pending}
              className="bg-amber-400 text-neutral-950 hover:bg-amber-300"
            >
              {pending ? "Posting..." : "Post event"}
            </Button>
          </div>
        </form>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}

      {events.length === 0 ? (
        <p className="text-sm text-neutral-500">No upcoming events. Plan something.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => {
            const myStatus = event.rsvps.find((r) => r.userId === currentUserId)?.status;
            const going = event.rsvps
              .filter((r) => r.status === "in")
              .map((r) => memberById.get(r.userId))
              .filter((m): m is Member => Boolean(m));
            const maybeCount = event.rsvps.filter((r) => r.status === "maybe").length;

            return (
              <article
                key={event.id}
                className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950"
              >
                {event.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={event.imageUrl} alt="" className="h-40 w-full object-cover" />
                ) : null}
                <div className="space-y-3 p-4">
                  <div className="space-y-1">
                    <h3 className="font-semibold">{event.title}</h3>
                    <p className="flex items-center gap-1.5 text-sm text-amber-300">
                      <CalendarDays className="size-4" />
                      {event.dateLabel}
                    </p>
                    {event.location ? (
                      <p className="flex items-center gap-1.5 text-sm text-neutral-400">
                        <MapPin className="size-4" />
                        {event.location}
                      </p>
                    ) : null}
                    {event.notes ? (
                      <p className="text-sm text-neutral-400">{event.notes}</p>
                    ) : null}
                    <p className="text-xs text-neutral-500">Posted by {event.hostName}</p>
                  </div>

                  <div className="flex gap-2">
                    {RSVP_BUTTONS.map(({ status, label }) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={myStatus === status ? "default" : "outline"}
                        disabled={pending}
                        onClick={() => handleRsvp(event.id, status)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {going.map((m) => (
                        <AvatarImage
                          key={m.id}
                          config={m.avatar}
                          size={28}
                          className="ring-2 ring-neutral-950"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-400">
                      {going.length} in{maybeCount ? `, ${maybeCount} maybe` : ""}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}