import { useEffect, useRef, useState } from "react";
import { Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";

/** Gambar dengan tombol zoom dan tampilan layar penuh. Tidak memengaruhi video/teks. */
export default function ZoomableImage({
  src,
  alt = "Gambar pembelajaran",
  className = "",
  ...imageProps
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef(null);

  const close = () => {
    setIsOpen(false);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setDragging(false);
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(4, value + 0.25));
      if (event.key === "-") setZoom((value) => Math.max(1, value - 0.25));
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const changeZoom = (amount) => {
    setZoom((current) => {
      const next = Math.min(4, Math.max(1, current + amount));
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const reset = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  const onPointerDown = (event) => {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { x: event.clientX - position.x, y: event.clientY - position.y };
    setDragging(true);
  };
  const onPointerMove = (event) => {
    if (!dragging || !dragStart.current) return;
    setPosition({ x: event.clientX - dragStart.current.x, y: event.clientY - dragStart.current.y });
  };
  const onPointerUp = () => {
    setDragging(false);
    dragStart.current = null;
  };

  if (!src) return null;

  return (
    <>
      <div className="group relative block w-full max-w-full">
        <img src={src} alt={alt} className={className} {...imageProps} />
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Perbesar gambar: ${alt}`}
          title="Perbesar gambar"
          className="absolute right-2 top-2 z-20 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-slate-900/90 px-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          <Maximize2 size={17} />
          <span>Perbesar</span>
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Perbesar gambar"
          onClick={(event) => { if (event.target === event.currentTarget) close(); }}
        >
          <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-slate-800/90 p-2 text-white shadow-xl">
            <button type="button" onClick={() => changeZoom(-0.25)} disabled={zoom <= 1} aria-label="Perkecil gambar" title="Zoom out" className="rounded-full p-2 hover:bg-slate-700 disabled:opacity-40"><Minus size={19} /></button>
            <span className="min-w-14 text-center text-sm font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => changeZoom(0.25)} disabled={zoom >= 4} aria-label="Perbesar gambar" title="Zoom in" className="rounded-full p-2 hover:bg-slate-700 disabled:opacity-40"><Plus size={19} /></button>
            <button type="button" onClick={reset} aria-label="Atur ulang ukuran" title="Reset" className="rounded-full p-2 hover:bg-slate-700"><RotateCcw size={18} /></button>
            <button type="button" onClick={close} aria-label="Tutup gambar" title="Tutup" className="rounded-full bg-rose-600 p-2 hover:bg-rose-700"><X size={19} /></button>
          </div>
          <div className="max-h-full max-w-full overflow-hidden">
            <img
              src={src}
              alt={alt}
              draggable="false"
              onWheel={(event) => { event.preventDefault(); changeZoom(event.deltaY < 0 ? 0.15 : -0.15); }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={`max-h-[88vh] max-w-[92vw] select-none object-contain ${zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in"}`}
              style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`, transformOrigin: "center center", touchAction: "none" }}
            />
          </div>
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-slate-800/80 px-4 py-2 text-xs text-slate-200">Gunakan +/− untuk mengatur ukuran • Geser gambar saat diperbesar • Esc untuk menutup</p>
        </div>
      )}
    </>
  );
}
