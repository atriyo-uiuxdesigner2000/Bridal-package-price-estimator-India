interface AdSenseSlotProps {
  slotId: string;
  label: string;
}

export function AdSenseSlot({ slotId, label }: AdSenseSlotProps) {
  return (
    <aside
      aria-label={label}
      data-ad-slot={slotId}
      className="no-print mx-auto my-8 flex w-full max-w-[728px] min-h-[100px] md:min-h-[90px] items-center justify-center rounded-2xl border border-dashed border-[#D8D2C8] bg-[#F4F0E8]/70 px-4 text-center"
    >
      <div className="space-y-0.5">
        <p className="text-[11px] font-medium tracking-wide text-[#5E5A55]">
          {label}
        </p>
        <p className="text-[11px] text-[#5E5A55]/75 font-mono tabular-nums">
          Reserved Zero-CLS Ad Slot · 320×100 Mobile / 728×90 Desktop
        </p>
      </div>
    </aside>
  );
}
