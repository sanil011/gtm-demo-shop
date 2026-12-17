// Explains how Meta drops the duplicate when the Pixel and CAPI send the same purchase
export default function DedupPanel({ orderId }: { orderId: string }) {
  return (
    <aside className="min-w-0 rounded-2xl bg-panel p-6 text-panel-text">
      <h2 className="font-display text-base font-semibold text-white">
        How Meta deduplicates this purchase
      </h2>
      <p className="mb-4 mt-1 text-sm text-panel-muted">
        Two copies arrive with the same event name and event_id, so one is dropped.
      </p>

      <div className="flex flex-col gap-2.5">
        <div className="rounded-[10px] bg-panel-inner p-3">
          <p className="text-sm font-semibold text-white">1. Browser · Meta Pixel</p>
          <p className="break-all font-mono text-xs text-panel-text">
            Purchase · eventID {orderId}
          </p>
        </div>
        <div className="rounded-[10px] bg-panel-inner p-3">
          <p className="text-sm font-semibold text-white">2. Server · sGTM → Conversions API</p>
          <p className="break-all font-mono text-xs text-panel-text">
            Purchase · event_id {orderId}
          </p>
        </div>
        <div className="rounded-[10px] bg-success-dark p-3">
          <p className="text-sm font-semibold text-white">Result in Meta</p>
          <p className="text-sm text-success-soft">1 Purchase counted, 1 marked deduplicated</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-panel-muted">
        GA4 and Google Ads use transaction_id the same way, so a refreshed thank-you page
        doesn&apos;t count a second sale.
      </p>
    </aside>
  );
}
