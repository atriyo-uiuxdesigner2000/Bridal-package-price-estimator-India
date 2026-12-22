import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  FolderOpen,
  IndianRupee,
  Printer,
  Sliders,
} from 'lucide-react';
import { CITIES_DATA } from '../data/citiesData';
import { BookingStatus, BrideFolder, StudioProfile } from '../types/saajquote';
import { formatINR, formatMinutesTo12h, parseTimeToMinutes } from '../utils/estimatorEngine';
import { detectDateConflicts } from '../services/studioStorage';

type DashboardTab = 'folders' | 'calendar' | 'rates' | 'plans';

interface MuaDashboardProps {
  studio: StudioProfile;
  folders: BrideFolder[];
  onUpdateStudio: (next: StudioProfile) => void;
  onUpdateStatus: (folderId: string, status: BookingStatus) => void;
  onRecordPayment: (folderId: string, amount: number) => void;
  onPrintFolder: (folder: BrideFolder) => void;
  onNavigate: (path: string) => void;
}

const STATUS_STYLE: Record<BookingStatus, string> = {
  'New Enquiry': 'text-[#6E2235] border-[#6E2235]/30 bg-[#6E2235]/[0.06]',
  'Date Held': 'text-[#8A5A00] border-[#8A5A00]/30 bg-[#8A5A00]/[0.06]',
  Confirmed: 'text-[#1F6F6B] border-[#1F6F6B]/30 bg-[#1F6F6B]/[0.08]',
  Completed: 'text-[#5E5A55] border-[#E8E4DE] bg-[#FAF8F5]',
};

export function MuaDashboard({
  studio,
  folders,
  onUpdateStudio,
  onUpdateStatus,
  onRecordPayment,
  onPrintFolder,
  onNavigate,
}: MuaDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('folders');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'bf-ananya-2027': true,
    'bf-ishita-2027': true,
  });

  // Inline payment modal state
  const [paymentModalFolderId, setPaymentModalFolderId] = useState<string | null>(null);
  const [paymentInput, setPaymentInput] = useState('15000');

  // Calendar state (defaults to January 2027 where sample wedding bookings sit)
  const [calYear, setCalYear] = useState(2027);
  const [calMonth, setCalMonth] = useState(0); // 0 = January
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>('2027-01-24');

  // Rate editor state
  const [draftStudio, setDraftStudio] = useState<StudioProfile>(studio);
  const [rateSavedToast, setRateSavedToast] = useState(false);
  const [copiedBioLink, setCopiedBioLink] = useState(false);

  // Plans billing cycle toggle
  const [annualBilling, setAnnualBilling] = useState(true);

  const conflictsByFolder = useMemo(() => detectDateConflicts(folders), [folders]);

  const filteredFolders = useMemo(() => {
    return folders.filter((f) => {
      const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        f.brideName.toLowerCase().includes(q) ||
        f.weddingDate.includes(q) ||
        f.events.some((e) => e.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [folders, statusFilter, searchQuery]);

  const metrics = useMemo(() => {
    const activeFolders = folders.filter((f) => f.status !== 'Completed');
    const confirmedPipeline = folders.reduce((sum, f) => sum + f.totalValue, 0);
    const totalAdvance = folders.reduce((sum, f) => sum + f.advancePaid, 0);
    const conflictCount = Object.keys(conflictsByFolder).length;
    return {
      totalFolders: folders.length,
      activeCount: activeFolders.length,
      confirmedPipeline,
      totalAdvance,
      conflictCount,
    };
  }, [folders, conflictsByFolder]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalFolderId) return;
    const amt = Number(paymentInput);
    if (!Number.isNaN(amt) && amt > 0) {
      onRecordPayment(paymentModalFolderId, amt);
    }
    setPaymentModalFolderId(null);
  };

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSlug =
      draftStudio.slug
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'glam-by-riya';

    const selectedCity = CITIES_DATA.find((c) => c.slug === draftStudio.citySlug);
    const updated: StudioProfile = {
      ...draftStudio,
      slug: cleanedSlug,
      cityName: selectedCity ? selectedCity.name : draftStudio.cityName,
    };
    setDraftStudio(updated);
    onUpdateStudio(updated);
    setRateSavedToast(true);
    setTimeout(() => setRateSavedToast(false), 2500);
  };

  const handleCopyBioLink = async () => {
    const url = `${window.location.origin}/studio/${studio.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedBioLink(true);
      setTimeout(() => setCopiedBioLink(false), 2200);
    } catch {
      setCopiedBioLink(false);
    }
  };

  const handleToggleProPreview = () => {
    const next = { ...studio, isProTier: !studio.isProTier };
    setDraftStudio(next);
    onUpdateStudio(next);
  };

  // Calendar grid computation
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay(); // 0=Sun

  const bookingsByDate = useMemo(() => {
    const map: Record<string, BrideFolder[]> = {};
    folders.forEach((f) => {
      if (!map[f.weddingDate]) map[f.weddingDate] = [];
      map[f.weddingDate].push(f);
    });
    return map;
  }, [folders]);

  const shiftMonth = (delta: number) => {
    const d = new Date(calYear, calMonth + delta, 1);
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
  };

  const paymentTargetFolder = folders.find((f) => f.id === paymentModalFolderId) ?? null;

  return (
    <main className="no-print mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Studio Workspace Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E8E4DE] pb-6 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-medium text-[#5E5A55]">
            B2B Studio Workspace · {studio.name} ({studio.cityName})
          </p>
          <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1C1C] sm:text-3xl">
            Studio Booking &amp; Rate Card Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleProPreview}
            className={`min-h-[40px] rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
              studio.isProTier
                ? 'border-[#1F6F6B] bg-[#1F6F6B] text-white'
                : 'border-[#E8E4DE] bg-white text-[#1C1C1C] hover:border-[#1C1C1C]'
            }`}
          >
            {studio.isProTier
              ? 'Pro Mode Active (Watermark Off)'
              : 'Preview Pro Mode (Remove Watermark)'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate(`/studio/${studio.slug}`)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#6E2235] px-4 py-2 text-xs font-semibold text-white hover:bg-[#581A2A]"
          >
            <span>Open Live Studio Link</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#E8E4DE] bg-white p-4">
          <p className="text-xs text-[#5E5A55]">Active Bride Folders</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1C1C1C] tabular-nums">
            {metrics.activeCount}
          </p>
        </div>
        <div className="rounded-lg border border-[#E8E4DE] bg-white p-4">
          <p className="text-xs text-[#5E5A55]">Total Package Pipeline</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1C1C1C] tabular-nums">
            {formatINR(metrics.confirmedPipeline)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E8E4DE] bg-white p-4">
          <p className="text-xs text-[#5E5A55]">Advance Collected</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1F6F6B] tabular-nums">
            {formatINR(metrics.totalAdvance)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E8E4DE] bg-white p-4">
          <p className="text-xs text-[#5E5A55]">Slot Conflicts Flagged</p>
          <p
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              metrics.conflictCount > 0 ? 'text-[#6E2235]' : 'text-[#1F6F6B]'
            }`}
          >
            {metrics.conflictCount > 0 ? `${metrics.conflictCount} overlaps` : '0'}
          </p>
        </div>
      </div>

      {/* 4 Clean Navigation Tabs */}
      <div
        role="tablist"
        aria-label="MUA Dashboard sections"
        className="mt-6 flex flex-wrap gap-2 border-b border-[#E8E4DE] pb-3"
      >
        {(
          [
            { id: 'folders', label: 'Enquiries & Bride Folders', icon: FolderOpen },
            { id: 'calendar', label: 'Conflict-Safe Calendar', icon: CalendarIcon },
            { id: 'rates', label: 'Rate Card & Studio Editor', icon: Sliders },
            { id: 'plans', label: 'SaaS Plans & Billing', icon: CreditCard },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#1C1C1C] text-white'
                  : 'border border-[#E8E4DE] bg-white text-[#5E5A55] hover:text-[#1C1C1C]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Enquiries & Multi-Event Bride Folders */}
      {activeTab === 'folders' && (
        <section className="mt-6 space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'New Enquiry', 'Date Held', 'Confirmed', 'Completed'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      statusFilter === st
                        ? 'bg-[#6E2235] text-white'
                        : 'border border-[#E8E4DE] bg-white text-[#5E5A55] hover:text-[#1C1C1C]'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <input
              type="search"
              placeholder="Search bride, date, or event..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[40px] w-full rounded-md border border-[#E8E4DE] bg-white px-3 text-sm text-[#1C1C1C] focus:border-[#6E2235] focus:outline-none sm:w-64"
            />
          </div>

          {filteredFolders.length === 0 ? (
            <div className="rounded-lg border border-[#E8E4DE] bg-white p-10 text-center">
              <p className="font-editorial text-lg font-semibold text-[#1C1C1C]">
                No matching bride folders
              </p>
              <p className="mt-1 text-xs text-[#5E5A55]">
                Clear your status filter or submit a test enquiry from your Studio page.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFolders.map((folder) => {
                const isExpanded = !!expandedIds[folder.id];
                const overlaps = conflictsByFolder[folder.id] || [];
                const hasConflict = overlaps.length > 0;

                return (
                  <article
                    key={folder.id}
                    className={`rounded-lg border bg-white transition-colors ${
                      hasConflict ? 'border-[#6E2235]' : 'border-[#E8E4DE]'
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="font-editorial text-xl font-semibold text-[#1C1C1C]">
                            {folder.brideName}
                          </h2>
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[folder.status]}`}
                          >
                            {folder.status}
                          </span>
                          {hasConflict && (
                            <span className="inline-flex items-center gap-1 rounded border border-[#6E2235] bg-[#6E2235] px-2 py-0.5 text-[11px] font-semibold text-white">
                              <AlertTriangle className="h-3 w-3" />
                              Double-Booking Conflict ({folder.weddingDate} · {folder.slotWindow})
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-[#5E5A55]">
                          <span className="font-mono font-medium text-[#1C1C1C] tabular-nums">
                            {folder.weddingDate}
                          </span>{' '}
                          · Ready-by {formatMinutesTo12h(parseTimeToMinutes(folder.readyByTime))} (
                          {folder.slotWindow}) · {folder.events.length} events ·{' '}
                          {folder.guestCount} guests · {folder.assignedArtists} artists
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
                            {formatINR(folder.totalValue)}
                          </p>
                          <p className="font-mono text-xs text-[#5E5A55] tabular-nums">
                            Adv {formatINR(folder.advancePaid)} · Bal{' '}
                            <span className="font-semibold text-[#6E2235]">
                              {formatINR(folder.balanceDue)}
                            </span>
                          </p>
                        </div>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => toggleExpand(folder.id)}
                          className="flex h-10 w-10 items-center justify-center rounded-md border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                        >
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#E8E4DE] bg-[#FAF8F5]/60 px-5 py-4">
                        {hasConflict && (
                          <div className="mb-4 flex items-start gap-2 rounded-md border border-[#6E2235]/40 bg-[#6E2235]/[0.06] px-3.5 py-2.5 text-xs text-[#6E2235]">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>
                              Overlaps with{' '}
                              <strong>
                                {overlaps.map((o) => `${o.brideName} (${o.status})`).join(', ')}
                              </strong>{' '}
                              on {folder.weddingDate} ({folder.slotWindow} slot). Verify senior artist staffing before confirming.
                            </span>
                          </div>
                        )}

                        <div className="grid gap-4 text-xs sm:grid-cols-3">
                          <div>
                            <p className="font-semibold text-[#5E5A55]">Events Inside Folder</p>
                            <p className="mt-1 text-sm text-[#1C1C1C]">
                              {folder.events.join(' · ')}
                            </p>
                          </div>
                          <div>
                            <p className="font-semibold text-[#5E5A55]">Contact &amp; Finish</p>
                            <p className="mt-1 font-mono text-sm text-[#1C1C1C]">
                              {folder.phone}
                            </p>
                            <p className="text-xs text-[#5E5A55]">{folder.finishLabel}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-[#5E5A55]">Studio Notes</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#5E5A55]">
                              {folder.notes || 'No custom notes added.'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E8E4DE] pt-4">
                          {folder.status !== 'Confirmed' && folder.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(folder.id, 'Confirmed')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#1F6F6B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#185955]"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Convert to Confirmed Booking</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setPaymentModalFolderId(folder.id);
                              setPaymentInput(
                                String(Math.min(15000, Math.max(5000, folder.balanceDue || 10000)))
                              );
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E8E4DE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1C] hover:border-[#1C1C1C]"
                          >
                            <IndianRupee className="h-3.5 w-3.5 text-[#6E2235]" />
                            <span>Record Advance Payment</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onPrintFolder(folder)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E8E4DE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1C] hover:border-[#1C1C1C]"
                          >
                            <Printer className="h-3.5 w-3.5 text-[#5E5A55]" />
                            <span>Generate Branded PDF Receipt/Quote</span>
                          </button>

                          {folder.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(folder.id, 'Completed')}
                              className="inline-flex min-h-[38px] items-center rounded-md border border-[#E8E4DE] bg-white px-3 py-1.5 text-xs font-medium text-[#5E5A55] hover:text-[#1C1C1C]"
                            >
                              Mark Completed
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Conflict-Safe Booking Calendar */}
      {activeTab === 'calendar' && (
        <section className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-lg border border-[#E8E4DE] bg-white p-5 sm:p-6 lg:col-span-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-editorial text-xl font-semibold text-[#1C1C1C]">
                {monthLabel}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => shiftMonth(-1)}
                  className="flex h-9 w-9 items-center justify-center rounded border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
                  className="flex h-9 w-9 items-center justify-center rounded border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#5E5A55]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} className="min-h-[68px] rounded bg-[#FAF8F5]/40" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(
                  day
                ).padStart(2, '0')}`;
                const dayBookings = bookingsByDate[dateStr] || [];
                const hasConflict = dayBookings.some((b) => !!conflictsByFolder[b.id]);
                const isSelected = selectedDateStr === dateStr;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDateStr(dateStr)}
                    className={`flex min-h-[72px] flex-col justify-between rounded-md border p-1.5 text-left transition-colors ${
                      hasConflict
                        ? 'border-[#6E2235] bg-[#6E2235]/[0.07]'
                        : isSelected
                          ? 'border-[#1C1C1C] bg-[#FAF8F5]'
                          : dayBookings.length > 0
                            ? 'border-[#1F6F6B]/40 bg-[#1F6F6B]/[0.04]'
                            : 'border-[#E8E4DE] bg-white hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#1C1C1C] tabular-nums">
                        {day}
                      </span>
                      {hasConflict && (
                        <AlertTriangle className="h-3 w-3 text-[#6E2235]" />
                      )}
                    </div>

                    <div className="space-y-0.5">
                      {dayBookings.slice(0, 2).map((b) => (
                        <p
                          key={b.id}
                          className={`truncate text-[10px] font-medium ${
                            hasConflict ? 'text-[#6E2235]' : 'text-[#1F6F6B]'
                          }`}
                        >
                          {b.slotWindow[0]} · {b.brideName.split(' ')[0]}
                        </p>
                      ))}
                      {dayBookings.length > 2 && (
                        <p className="text-[10px] text-[#5E5A55]">
                          +{dayBookings.length - 2} more
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Detail Pane */}
          <div className="rounded-lg border border-[#E8E4DE] bg-white p-5 sm:p-6 lg:col-span-4">
            <p className="text-xs font-semibold text-[#5E5A55]">Selected Date Schedule</p>
            <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1C1C] font-mono tabular-nums">
              {selectedDateStr || 'Select a date'}
            </h3>

            {selectedDateStr && (bookingsByDate[selectedDateStr] || []).length > 0 ? (
              <div className="mt-4 space-y-3">
                {(bookingsByDate[selectedDateStr] || []).map((b) => {
                  const isConflict = !!conflictsByFolder[b.id];
                  return (
                    <div
                      key={b.id}
                      className={`rounded-md border p-3.5 text-xs ${
                        isConflict
                          ? 'border-[#6E2235] bg-[#6E2235]/[0.05]'
                          : 'border-[#E8E4DE] bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1C1C1C]">{b.brideName}</span>
                        <span className="font-mono text-[#5E5A55]">{b.slotWindow}</span>
                      </div>
                      <p className="mt-1 text-[#5E5A55]">
                        Ready by {formatMinutesTo12h(parseTimeToMinutes(b.readyByTime))} ·{' '}
                        {b.assignedArtists} artists
                      </p>
                      <p className="mt-1 text-[#5E5A55]">{b.events.join(', ')}</p>
                      {isConflict && (
                        <p className="mt-2 font-semibold text-[#6E2235]">
                          Slot overlap detected — assign separate team or hold date.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-md border border-[#E8E4DE] bg-[#FAF8F5] p-4 text-xs text-[#5E5A55]">
                No slots booked. Morning and Evening open.
              </p>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: 5-Minute Rate Card & Studio Editor */}
      {activeTab === 'rates' && (
        <form
          onSubmit={handleSaveRates}
          className="mt-6 space-y-6 rounded-lg border border-[#E8E4DE] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8E4DE] pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#1C1C1C]">
                5-Minute Rate Card &amp; Studio Profile Editor
              </h2>
              <p className="mt-1 text-xs text-[#5E5A55]">
                Updates live at <span className="font-mono">/studio/{draftStudio.slug}</span>.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyBioLink}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] hover:border-[#1C1C1C] shrink-0"
            >
              {copiedBioLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1F6F6B]" />
                  <span>Copied Bio Link ✓</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#5E5A55]" />
                  <span>Copy Instagram Bio Link</span>
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#5E5A55]">Studio Name</label>
              <input
                type="text"
                value={draftStudio.name}
                onChange={(e) => setDraftStudio({ ...draftStudio, name: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5A55]">
                Studio URL Slug (/studio/...)
              </label>
              <input
                type="text"
                value={draftStudio.slug}
                onChange={(e) => setDraftStudio({ ...draftStudio, slug: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5A55]">Primary City</label>
              <select
                value={draftStudio.citySlug}
                onChange={(e) =>
                  setDraftStudio({ ...draftStudio, citySlug: e.target.value })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 text-sm"
              >
                {CITIES_DATA.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5A55]">
                WhatsApp Number (with 91)
              </label>
              <input
                type="text"
                value={draftStudio.whatsappNumber}
                onChange={(e) =>
                  setDraftStudio({ ...draftStudio, whatsappNumber: e.target.value })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5E5A55]">
                Instagram Handle
              </label>
              <input
                type="text"
                value={draftStudio.instagramHandle}
                onChange={(e) =>
                  setDraftStudio({ ...draftStudio, instagramHandle: e.target.value })
                }
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-semibold text-[#5E5A55]">Studio Bio</label>
              <input
                type="text"
                value={draftStudio.bio}
                onChange={(e) => setDraftStudio({ ...draftStudio, bio: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-[#E8E4DE] pt-6">
            <h3 className="font-editorial text-lg font-semibold text-[#1C1C1C]">
              Service &amp; Guardrail Rates (₹)
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  { key: 'hdBridal', label: 'Bridal HD Rate (₹)' },
                  { key: 'airbrushBridal', label: 'Bridal Airbrush (₹)' },
                  { key: 'signatureBridal', label: 'Signature Luxury (₹)' },
                  { key: 'reception', label: 'Reception Look (₹)' },
                  { key: 'engagement', label: 'Engagement Look (₹)' },
                  { key: 'sangeet', label: 'Sangeet Look (₹)' },
                  { key: 'guestRate', label: 'Guest Rate / Person (₹)' },
                  { key: 'bulkDiscountPercent', label: 'Bulk Discount % (10+)' },
                  { key: 'minGuestFloor', label: 'Min Guest Floor (₹)' },
                  { key: 'earlyMorningFee', label: 'Early-Morning Fee (₹)' },
                  { key: 'outstationFee', label: 'Outstation Travel (₹)' },
                  { key: 'drapingPerPerson', label: 'Saree Draping (₹)' },
                ] as const
              ).map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-[#5E5A55]">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftStudio.rates[field.key]}
                    onChange={(e) =>
                      setDraftStudio({
                        ...draftStudio,
                        rates: {
                          ...draftStudio.rates,
                          [field.key]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 font-mono text-sm tabular-nums"
                  />
                </div>
              ))}
            </div>

            <label className="mt-4 inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#1C1C1C]">
              <input
                type="checkbox"
                checked={draftStudio.rates.gstEnabledByDefault}
                onChange={(e) =>
                  setDraftStudio({
                    ...draftStudio,
                    rates: {
                      ...draftStudio.rates,
                      gstEnabledByDefault: e.target.checked,
                    },
                  })
                }
                className="h-4 w-4 accent-[#6E2235]"
              />
              <span>Enable 18% GST calculation by default on Studio quotes</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-[#E8E4DE] pt-5">
            <button
              type="submit"
              className="min-h-[44px] rounded-md bg-[#6E2235] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#581A2A]"
            >
              Save Studio Rate Card
            </button>
            {rateSavedToast && (
              <span className="text-xs font-semibold text-[#1F6F6B]">
                Saved &amp; synced to /studio/{draftStudio.slug} ✓
              </span>
            )}
          </div>
        </form>
      )}

      {/* TAB 4: SaaS Plans & Billing Preview */}
      {activeTab === 'plans' && (
        <section className="mt-6 space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-[#E8E4DE] bg-white p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1C1C1C]">
                Transparent Pricing Built for Seasonal Indian MUAs
              </h2>
              <p className="mt-1 text-sm text-[#5E5A55]">
                Keep your studio link active year-round.
              </p>
            </div>

            <div className="inline-flex rounded-md border border-[#E8E4DE] bg-[#FAF8F5] p-1 shrink-0 self-start">
              <button
                type="button"
                onClick={() => setAnnualBilling(false)}
                className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold ${
                  !annualBilling ? 'bg-white text-[#1C1C1C]' : 'text-[#5E5A55]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnualBilling(true)}
                className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold ${
                  annualBilling ? 'bg-[#6E2235] text-white' : 'text-[#5E5A55]'
                }`}
              >
                Annual (Save 25%)
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Free Forever */}
            <div className="flex flex-col justify-between rounded-lg border border-[#E8E4DE] bg-white p-6">
              <div>
                <p className="text-xs font-semibold text-[#5E5A55]">For New Freelancers</p>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1C1C]">
                  Free Forever
                </h3>
                <p className="mt-3 font-mono text-3xl font-semibold text-[#1C1C1C] tabular-nums">
                  ₹0
                </p>
                <p className="text-xs text-[#5E5A55]">No card required</p>

                <ul className="mt-5 space-y-2.5 border-t border-[#E8E4DE] pt-4 text-xs text-[#5E5A55]">
                  <li>• Custom rate calculator &amp; WhatsApp link</li>
                  <li>• Up to 5 bride folders / month</li>
                  <li>• Includes &ldquo;Powered by SaajQuote&rdquo; footer badge</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = { ...studio, isProTier: false };
                  setDraftStudio(next);
                  onUpdateStudio(next);
                }}
                className={`mt-6 min-h-[42px] w-full rounded-md border px-4 py-2 text-xs font-semibold ${
                  !studio.isProTier
                    ? 'border-[#1C1C1C] bg-[#FAF8F5] text-[#1C1C1C]'
                    : 'border-[#E8E4DE] text-[#5E5A55] hover:border-[#1C1C1C]'
                }`}
              >
                {!studio.isProTier ? 'Current Demo Tier' : 'Switch to Free Tier'}
              </button>
            </div>

            {/* Solo MUA Pro */}
            <div className="flex flex-col justify-between rounded-lg border border-[#6E2235] bg-white p-6">
              <div>
                <p className="text-xs font-semibold text-[#6E2235]">Most Popular · Solo Artists</p>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1C1C]">
                  Solo MUA Pro
                </h3>
                <p className="mt-3 font-mono text-3xl font-semibold text-[#1C1C1C] tabular-nums">
                  {annualBilling ? '₹3,499' : '₹399'}
                  <span className="text-xs font-normal text-[#5E5A55]">
                    {annualBilling ? ' / year' : ' / month'}
                  </span>
                </p>
                <p className="text-xs text-[#1F6F6B]">
                  {annualBilling ? '₹292/mo effective · Save 25%' : 'Billed monthly'}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#E8E4DE] pt-4 text-xs text-[#1C1C1C]">
                  <li>• Ad-free branded studio bio link</li>
                  <li>• Remove &ldquo;Powered by SaajQuote&rdquo; watermark</li>
                  <li>• Unlimited bride folders &amp; conflict calendar</li>
                  <li>• Branded PDF receipts &amp; advance ledger</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = { ...studio, isProTier: true };
                  setDraftStudio(next);
                  onUpdateStudio(next);
                }}
                className="mt-6 min-h-[42px] w-full rounded-md bg-[#6E2235] px-4 py-2 text-xs font-semibold text-white hover:bg-[#581A2A]"
              >
                {studio.isProTier
                  ? 'Pro Preview Active ✓'
                  : 'Preview Pro Mode (Remove Watermark)'}
              </button>
            </div>

            {/* Studio Growth */}
            <div className="flex flex-col justify-between rounded-lg border border-[#E8E4DE] bg-white p-6">
              <div>
                <p className="text-xs font-semibold text-[#5E5A55]">For Boutique Salons &amp; Teams</p>
                <h3 className="mt-1 font-editorial text-xl font-semibold text-[#1C1C1C]">
                  Studio Growth
                </h3>
                <p className="mt-3 font-mono text-3xl font-semibold text-[#1C1C1C] tabular-nums">
                  {annualBilling ? '₹10,999' : '₹1,199'}
                  <span className="text-xs font-normal text-[#5E5A55]">
                    {annualBilling ? ' / year' : ' / month'}
                  </span>
                </p>
                <p className="text-xs text-[#1F6F6B]">
                  {annualBilling ? '₹917/mo effective · Save 25%' : 'Billed monthly'}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#E8E4DE] pt-4 text-xs text-[#5E5A55]">
                  <li>• Everything in Solo MUA Pro</li>
                  <li>• Multi-staff artist roster scheduling</li>
                  <li>• 18% GST itemized invoicing export</li>
                  <li>• Client CRM folders &amp; priority onboarding</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = { ...studio, isProTier: true };
                  setDraftStudio(next);
                  onUpdateStudio(next);
                }}
                className="mt-6 min-h-[42px] w-full rounded-md border border-[#1C1C1C] bg-white px-4 py-2 text-xs font-semibold text-[#1C1C1C] hover:bg-[#FAF8F5]"
              >
                Activate Studio Preview
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Inline Record Advance Payment Modal */}
      {paymentTargetFolder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Record Advance Payment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <form
            onSubmit={handleConfirmPayment}
            className="w-full max-w-md rounded-lg border border-[#E8E4DE] bg-white p-6"
          >
            <h3 className="font-editorial text-xl font-semibold text-[#1C1C1C]">
              Record Advance Payment
            </h3>
            <p className="mt-1 text-xs text-[#5E5A55]">
              {paymentTargetFolder.brideName} · Balance Due{' '}
              <span className="font-mono font-semibold text-[#6E2235]">
                {formatINR(paymentTargetFolder.balanceDue)}
              </span>
            </p>

            <label className="mt-4 block text-xs font-semibold text-[#5E5A55]">
              Payment Received (₹)
            </label>
            <input
              type="number"
              min={100}
              max={paymentTargetFolder.balanceDue || paymentTargetFolder.totalValue}
              required
              value={paymentInput}
              onChange={(e) => setPaymentInput(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3 font-mono text-base font-semibold text-[#1C1C1C] focus:border-[#6E2235] focus:outline-none"
            />

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentModalFolderId(null)}
                className="min-h-[40px] rounded-md border border-[#E8E4DE] px-4 py-2 text-xs font-semibold text-[#5E5A55]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-md bg-[#1F6F6B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#185955]"
              >
                Save Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
