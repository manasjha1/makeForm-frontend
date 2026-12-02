import { useEffect, useRef, useState } from "react";
import { Eraser, PenTool, Loader2, CheckCircle2 } from "lucide-react";

export default function SignaturePad({
  id,
  invalid,
  uploading = false,
  capturedUrl,
  onCaptureFile,
  onClear,
}: {
  id: string;
  invalid?: boolean;
  uploading?: boolean;
  capturedUrl?: string;
  onCaptureFile: (file: File, previewUrl: string) => void;
  onClear: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(Boolean(capturedUrl));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#191c1d";
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || uploading) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawingRef.current = true;
    hasStrokeRef.current = true;
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finalizeStroke = () => {
    if (!drawingRef.current || !canvasRef.current || !hasStrokeRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL("image/png");
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], "signature.png", { type: "image/png" });
      onCaptureFile(file, dataUrl);
    }, "image/png");
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    hasStrokeRef.current = false;
    setHasStroke(false);
    onClear();
  };

  return (
    <div
      className={`rounded-xl border bg-surface p-3 transition-all ${
        invalid
          ? "border-error bg-red-50/40"
          : "border-surface-container-highest hover:border-outline-variant focus-within:border-primary-container"
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-xs text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <PenTool size={13} className="text-primary" />
          Sign inside the pad below
        </span>
        <div className="flex items-center gap-2">
          {uploading ? (
            <span className="inline-flex items-center gap-1 text-primary font-semibold">
              <Loader2 size={12} className="animate-spin" />
              Saving...
            </span>
          ) : (
            capturedUrl && (
              <span className="inline-flex items-center gap-1 text-secondary font-semibold">
                <CheckCircle2 size={12} />
                Captured
              </span>
            )
          )}
          <button
            type="button"
            onClick={clearPad}
            disabled={uploading || (!hasStroke && !capturedUrl)}
            className="inline-flex items-center gap-1 rounded-lg border border-surface-container-highest bg-white px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant hover:border-red-200 hover:bg-red-50 hover:text-error disabled:opacity-40 cursor-pointer"
          >
            <Eraser size={12} />
            Clear
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-dashed border-outline-variant bg-white">
        {capturedUrl && !hasStrokeRef.current ? (
          <img
            src={capturedUrl}
            alt="Captured signature"
            className="mx-auto h-36 w-full object-contain bg-white"
          />
        ) : (
          <canvas
            id={id}
            ref={canvasRef}
            width={560}
            height={160}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finalizeStroke}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
            className="block h-36 w-full touch-none cursor-crosshair bg-white"
          />
        )}
        <div className="pointer-events-none absolute inset-x-4 bottom-4 border-b border-surface-container-highest" />
      </div>
    </div>
  );
}
