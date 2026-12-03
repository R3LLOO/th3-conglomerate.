"use client";

import { useState, useTransition } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPhotoRecord } from "@/app/actions/hub";
import { uploadImage } from "@/lib/upload";

export type HubPhoto = {
  id: string;
  url: string;
  caption: string;
  authorName: string;
  dateLabel: string;
};

const MAX_FILES = 10;

export function PhotoDumpSection({
  photos,
  currentUserId,
}: {
  photos: HubPhoto[];
  currentUserId: string;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);
  const [openIndex, setOpenIndex] = useState(-1); // -1 = viewer closed
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (files.length === 0) {
      setError("Pick at least one photo.");
      return;
    }
    if (files.length > MAX_FILES) {
      setError(`Pick ${MAX_FILES} photos or fewer.`);
      return;
    }

    startTransition(async () => {
      for (let i = 0; i < files.length; i++) {
        setProgress(`Uploading ${i + 1} of ${files.length}...`);
        const upload = await uploadImage(files[i], `${currentUserId}/dump`);
        if ("error" in upload) {
          setError(upload.error);
          setProgress("");
          return;
        }
        const result = await createPhotoRecord({ storagePath: upload.path, caption });
        if (result.error) {
          setError(result.error);
          setProgress("");
          return;
        }
      }
      setProgress("");
      setFiles([]);
      setCaption("");
      setFileInputKey((k) => k + 1);
    });
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Photo dump</h2>
        <p className="text-sm text-neutral-400">Private to the crew. Links expire after an hour.</p>
      </div>

      <form
        onSubmit={handleUpload}
        className="grid gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <div className="space-y-1.5">
          <Label htmlFor="photoFiles">Photos (up to {MAX_FILES})</Label>
          <Input
            key={fileInputKey}
            id="photoFiles"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="photoCaption">Caption</Label>
          <Input
            id="photoCaption"
            maxLength={200}
            placeholder="Leg day survivors"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>
        <Button
          type="submit"
          disabled={pending}
          className="bg-amber-400 text-neutral-950 hover:bg-amber-300"
        >
          {pending ? "Uploading..." : "Upload"}
        </Button>
      </form>

      {progress ? <p className="text-sm text-neutral-400">{progress}</p> : null}
      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}

      {photos.length === 0 ? (
        <p className="text-sm text-neutral-500">No photos yet. Start the dump.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setOpenIndex(index)}
              className="group relative aspect-square overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.caption || "Photo"}
                loading="lazy"
                className="h-full w-full object-cover transition group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-left text-[11px] text-neutral-200">
                {photo.authorName} · {photo.dateLabel}
              </span>
            </button>
          ))}
        </div>
      )}

      <Lightbox
        open={openIndex >= 0}
        index={openIndex}
        close={() => setOpenIndex(-1)}
        slides={photos.map((p) => ({ src: p.url, alt: p.caption }))}
      />
    </section>
  );
}