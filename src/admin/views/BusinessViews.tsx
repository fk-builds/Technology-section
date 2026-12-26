import { useState } from 'react';
import { CalendarClock, Download, Inbox, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api.ts';
import type {
  BookingEntry,
  MessageEntry,
  PricingPackage,
  ServiceCategory,
  ServiceItem,
  SocialLink,
  TeamReelConfig,
  TestimonialItem,
} from '../types.ts';
import type { ConfigViewProps } from './WebsiteViews.tsx';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  PageHeader,
  SaveButton,
  safeImageSrc,
} from '../components/ui.tsx';

function exportCsv(filename: string, headers: string[], rows: string[][]) {
  const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function ServicesManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [services, setServices] = useState<ServiceItem[]>(config.services);
  const [teamReel, setTeamReel] = useState<TeamReelConfig>(
    config.teamReel || {
      eyebrow: 'Full & Custom Tuning',
      title: 'Precision Services.\nBuilt for Your Car.',
      allLabel: 'All Services',
      autoplay: false,
    },
  );
  const [search, setSearch] = useState('');
  const filtered = services.filter((s) => `${s.title} ${s.category} ${s.desc}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services Management"
        description="Manage Full Engine Tuning, Custom Tuning, diagnostics, and the Framer TeamReel showcase header on /services/."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setServices([
                  {
                    id: `svc-${Date.now()}`,
                    title: 'New Workshop Service',
                    category: config.categories[0]?.slug || 'tuning',
                    desc: '',
                    points: ['Diagnostic inspection'],
                    detailHref: '/contact/',
                    img: '/src/assets/images/cutout_engine.webp',
                    isPhoto: false,
                    published: true,
                  },
                  ...services,
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Service
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('services', services)} />
          </>
        }
      />

      <Card
        title="Services TeamReel Header Settings"
        subtitle="Controls the interactive horizontal reel showcase on /services/ (supports Full & Custom Tuning filters)"
        action={<SaveButton saving={saving} onClick={() => onSaveSection('teamReel', teamReel)} label="Save Reel Header" />}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Eyebrow Badge">
            <input
              className="adm-input"
              value={teamReel.eyebrow}
              onChange={(e) => setTeamReel({ ...teamReel, eyebrow: e.target.value })}
            />
          </Field>
          <Field label="All Filter Label">
            <input
              className="adm-input"
              value={teamReel.allLabel}
              onChange={(e) => setTeamReel({ ...teamReel, allLabel: e.target.value })}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Reel Title (supports newline)">
              <textarea
                rows={2}
                className="adm-input text-xs"
                value={teamReel.title}
                onChange={(e) => setTeamReel({ ...teamReel, title: e.target.value })}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold sm:col-span-2">
            <input
              type="checkbox"
              checked={teamReel.autoplay}
              onChange={(e) => setTeamReel({ ...teamReel, autoplay: e.target.checked })}
            />
            Enable gentle autoplay on the TeamReel slider
          </label>
        </div>
      </Card>

      <div className="max-w-xs">
        <input className="adm-input" placeholder="Search services…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {filtered.map((svc) => {
          const idx = services.findIndex((x) => x.id === svc.id);
          return (
            <Card
              key={svc.id}
              title={svc.title}
              action={
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={svc.published}
                      onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, published: e.target.checked } : x)))}
                    />
                    Live
                  </label>
                  <Button variant="danger" size="sm" onClick={() => setServices(services.filter((_, i) => i !== idx))}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Service Title">
                  <input className="adm-input" value={svc.title} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} />
                </Field>
                <Field label="Category">
                  <select className="adm-input" value={svc.category} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))}>
                    {config.categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Image URL">
                  <input className="adm-input adm-mono text-xs" value={svc.img} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, img: e.target.value } : x)))} />
                </Field>
                <Field label="Detail Page Link">
                  <input className="adm-input adm-mono text-xs" value={svc.detailHref} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, detailHref: e.target.value } : x)))} />
                </Field>
              </div>
              <div className="mt-3 space-y-3">
                <Field label="Description">
                  <textarea rows={2} className="adm-input" value={svc.desc} onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)))} />
                </Field>
                <Field label="Key Points (one per line)">
                  <textarea
                    rows={3}
                    className="adm-input text-xs"
                    value={svc.points.join('\n')}
                    onChange={(e) => setServices(services.map((x, i) => (i === idx ? { ...x, points: e.target.value.split('\n').filter(Boolean) } : x)))}
                  />
                </Field>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function ServiceCategoriesView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [categories, setCategories] = useState<ServiceCategory[]>(config.categories);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Categories"
        description="Organize workshop services into filterable groups shown on the Services page."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setCategories([
                  ...categories,
                  { id: `cat-${Date.now()}`, name: 'New Category', slug: `cat-${categories.length + 1}`, description: '' },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Category
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('categories', categories)} />
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        {categories.map((cat, idx) => (
          <Card key={cat.id} title={cat.name} action={<Button variant="danger" size="sm" onClick={() => setCategories(categories.filter((_, i) => i !== idx))}><Trash2 className="h-3.5 w-3.5" /></Button>}>
            <div className="space-y-3">
              <Field label="Name">
                <input className="adm-input" value={cat.name} onChange={(e) => setCategories(categories.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} />
              </Field>
              <Field label="Slug">
                <input className="adm-input adm-mono text-xs" value={cat.slug} onChange={(e) => setCategories(categories.map((x, i) => (i === idx ? { ...x, slug: e.target.value } : x)))} />
              </Field>
              <Field label="Description">
                <textarea rows={2} className="adm-input text-xs" value={cat.description} onChange={(e) => setCategories(categories.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} />
              </Field>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function PricingManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [pricing, setPricing] = useState<PricingPackage[]>(config.pricing);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pricing Management"
        description="Update package titles, PKR rates, and included checks. The Pricing page wallet cards & receipt printer remain protected untouched."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setPricing([
                  ...pricing,
                  {
                    id: `pkg-${Date.now()}`,
                    title: 'New Package',
                    price: '1,500',
                    per: '/ vehicle',
                    featured: false,
                    ctaLabel: 'Book Package',
                    ctaHref: '/book/',
                    features: ['Complete inspection'],
                    published: true,
                  },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Package
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('pricing', pricing)} />
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-3">
        {pricing.map((pkg, idx) => (
          <Card
            key={pkg.id}
            title={pkg.title}
            action={
              <Button variant="danger" size="sm" onClick={() => setPricing(pricing.filter((_, i) => i !== idx))}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            }
          >
            <div className="space-y-3">
              <Field label="Package Title">
                <input className="adm-input" value={pkg.title} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={`Price (${config.general.currency})`}>
                  <input className="adm-input adm-mono" value={pkg.price} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, price: e.target.value } : x)))} />
                </Field>
                <Field label="Unit Label">
                  <input className="adm-input" value={pkg.per} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, per: e.target.value } : x)))} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="CTA Label">
                  <input className="adm-input" value={pkg.ctaLabel} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, ctaLabel: e.target.value } : x)))} />
                </Field>
                <Field label="CTA Link">
                  <input className="adm-input adm-mono text-xs" value={pkg.ctaHref} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, ctaHref: e.target.value } : x)))} />
                </Field>
              </div>
              <Field label="Included Features (one per line)">
                <textarea
                  rows={4}
                  className="adm-input text-xs"
                  value={pkg.features.join('\n')}
                  onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, features: e.target.value.split('\n').filter(Boolean) } : x)))}
                />
              </Field>
              <div className="flex items-center justify-between text-xs font-semibold">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={pkg.featured} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, featured: e.target.checked } : x)))} />
                  Featured
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={pkg.published} onChange={(e) => setPricing(pricing.map((x, i) => (i === idx ? { ...x, published: e.target.checked } : x)))} />
                  Published
                </label>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function TestimonialsView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [items, setItems] = useState<TestimonialItem[]>(config.testimonials);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Testimonials & Reviews"
        description="Manage customer feedback cards shown on the landing page (hidden from top navigation)."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setItems([
                  { id: `rev-${Date.now()}`, name: 'Customer Name', quote: '', source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-ahmad.webp', published: true },
                  ...items,
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Testimonial
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('testimonials', items)} />
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((r, idx) => (
          <Card
            key={r.id}
            title={r.name}
            action={
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1 text-xs">
                  <input type="checkbox" checked={r.published} onChange={(e) => setItems(items.map((x, i) => (i === idx ? { ...x, published: e.target.checked } : x)))} />
                  Live
                </label>
                <Button variant="danger" size="sm" onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            }
          >
            <div className="flex items-center gap-3 mb-3">
              <img src={safeImageSrc(r.avatar)} alt={r.name} className="h-10 w-10 rounded-full object-cover" />
              <div className="flex-1 grid gap-2 sm:grid-cols-2">
                <input className="adm-input text-xs" value={r.name} onChange={(e) => setItems(items.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} placeholder="Customer Name" />
                <input className="adm-input text-xs" value={r.source} onChange={(e) => setItems(items.map((x, i) => (i === idx ? { ...x, source: e.target.value } : x)))} placeholder="Source" />
              </div>
            </div>
            <Field label="Quote">
              <textarea rows={2} className="adm-input text-xs" value={r.quote} onChange={(e) => setItems(items.map((x, i) => (i === idx ? { ...x, quote: e.target.value } : x)))} />
            </Field>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ContactInfoView({ config, saving, onSaveFull }: ConfigViewProps) {
  const [brand, setBrand] = useState(config.brand);
  const [socials, setSocials] = useState<SocialLink[]>(config.socials);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contact Information & Socials"
        description="Update address, business hours, technician phones, WhatsApp links, Google Maps pin, and social profiles."
        actions={<SaveButton saving={saving} onClick={() => onSaveFull({ ...config, brand, socials }, 'Contact Information')} />}
      />

      <Card title="Workshop Contact Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Address">
            <input className="adm-input" value={brand.address} onChange={(e) => setBrand({ ...brand, address: e.target.value })} />
          </Field>
          <Field label="Opening Hours">
            <input className="adm-input" value={brand.hours} onChange={(e) => setBrand({ ...brand, hours: e.target.value })} />
          </Field>
          <Field label="Primary Phone Label">
            <input className="adm-input" value={brand.phone1Label} onChange={(e) => setBrand({ ...brand, phone1Label: e.target.value })} />
          </Field>
          <Field label="Primary Phone">
            <input className="adm-input" value={brand.phone1} onChange={(e) => setBrand({ ...brand, phone1: e.target.value })} />
          </Field>
          <Field label="Secondary Phone Label">
            <input className="adm-input" value={brand.phone2Label} onChange={(e) => setBrand({ ...brand, phone2Label: e.target.value })} />
          </Field>
          <Field label="Secondary Phone">
            <input className="adm-input" value={brand.phone2} onChange={(e) => setBrand({ ...brand, phone2: e.target.value })} />
          </Field>
          <Field label="WhatsApp 1 (country code + digits)">
            <input className="adm-input adm-mono" value={brand.wa1} onChange={(e) => setBrand({ ...brand, wa1: e.target.value })} />
          </Field>
          <Field label="WhatsApp 2 (country code + digits)">
            <input className="adm-input adm-mono" value={brand.wa2} onChange={(e) => setBrand({ ...brand, wa2: e.target.value })} />
          </Field>
          <Field label="Email Address">
            <input className="adm-input" value={brand.email} onChange={(e) => setBrand({ ...brand, email: e.target.value })} />
          </Field>
          <Field label="Google Maps Share Link">
            <input className="adm-input adm-mono text-xs" value={brand.mapUrl} onChange={(e) => setBrand({ ...brand, mapUrl: e.target.value })} />
          </Field>
        </div>
      </Card>

      <Card title="Social Media Links">
        <div className="space-y-3">
          {socials.map((s, idx) => (
            <div key={s.id} className="grid items-center gap-3 sm:grid-cols-12">
              <div className="sm:col-span-3 font-semibold text-sm">{s.name}</div>
              <div className="sm:col-span-7">
                <input className="adm-input adm-mono text-xs" value={s.url} onChange={(e) => setSocials(socials.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))} />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <label className="flex items-center gap-1.5 text-xs">
                  <input type="checkbox" checked={s.enabled} onChange={(e) => setSocials(socials.map((x, i) => (i === idx ? { ...x, enabled: e.target.checked } : x)))} />
                  Show
                </label>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function BookingsView({
  bookings,
  onChanged,
  onNotify,
}: {
  bookings: BookingEntry[];
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pendingDelete, setPendingDelete] = useState<BookingEntry | null>(null);

  const filtered = bookings.filter((b) => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    return `${b.customer_name} ${b.phone} ${b.package_name} ${b.notes || ''}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments & Bookings"
        description="Review, confirm, complete, or export live workshop booking requests."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportCsv(
                'workshop-bookings.csv',
                ['Name', 'Phone', 'Package', 'Date', 'Time', 'Status', 'Notes', 'Source'],
                filtered.map((b) => [b.customer_name, b.phone, b.package_name, b.preferred_date || '', b.preferred_time || '', b.status, b.notes || '', b.source]),
              )
            }
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          <input className="adm-input max-w-xs" placeholder="Search bookings…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="adm-input w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={<CalendarClock className="h-8 w-8" />} title="No booking requests found" description="Bookings submitted via /book-appointment appear here in real time." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--adm-line)] text-xs text-[var(--adm-ink-muted)] uppercase">
                <tr>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Service / Package</th>
                  <th className="pb-2">Preferred</th>
                  <th className="pb-2">Source</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-line)]">
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-3">
                      <div className="font-semibold">{b.customer_name}</div>
                      <div className="adm-mono text-xs text-[var(--adm-ink-muted)]">{b.phone}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <div>{b.package_name}</div>
                      {b.notes && <div className="max-w-xs truncate text-xs text-[var(--adm-ink-muted)]">{b.notes}</div>}
                    </td>
                    <td className="py-3 pr-3 text-xs text-[var(--adm-ink-muted)]">
                      {b.preferred_date || 'Flexible'} {b.preferred_time ? `· ${b.preferred_time}` : ''}
                    </td>
                    <td className="py-3 pr-3">
                      <Badge tone={b.source === 'supabase' ? 'success' : 'neutral'}>{b.source}</Badge>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        className="adm-input py-1 text-xs"
                        value={b.status}
                        onChange={async (e) => {
                          try {
                            await adminApi.updateBookingStatus(b.id, e.target.value as BookingEntry['status']);
                            await onChanged();
                            onNotify('success', 'Booking status updated.');
                          } catch (err) {
                            onNotify('error', err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                      >
                        <option value="new">New</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <Button variant="danger" size="sm" onClick={() => setPendingDelete(b)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete booking request?"
        message={`Permanently delete booking from ${pendingDelete?.customer_name}?`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          try {
            await adminApi.deleteBooking(pendingDelete.id);
            await onChanged();
            onNotify('success', 'Booking deleted.');
          } catch (err) {
            onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
          } finally {
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
}

export function LeadsView({
  messages,
  onChanged,
  onNotify,
}: {
  messages: MessageEntry[];
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<MessageEntry | null>(null);
  const filtered = messages.filter((m) => `${m.customer_name} ${m.phone || ''} ${m.email || ''} ${m.message}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads & Inquiries"
        description="Manage customer questions received from the Contact page and homepage inquiry form."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportCsv(
                'workshop-inquiries.csv',
                ['Name', 'Phone', 'Email', 'Message', 'Status', 'Source'],
                filtered.map((m) => [m.customer_name, m.phone || '', m.email || '', m.message, m.status, m.source]),
              )
            }
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <Card>
        <div className="mb-4 max-w-xs">
          <input className="adm-input" placeholder="Search inquiries…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={<Inbox className="h-8 w-8" />} title="No customer inquiries yet" description="Messages submitted on the website will appear here automatically." />
        ) : (
          <div className="space-y-3">
            {filtered.map((m) => (
              <div key={m.id} className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{m.customer_name}</span>
                      <Badge tone={m.source === 'supabase' ? 'success' : 'neutral'}>{m.source}</Badge>
                    </div>
                    <div className="adm-mono mt-0.5 text-xs text-[var(--adm-ink-muted)]">
                      {[m.phone, m.email].filter(Boolean).join(' · ') || 'No contact info'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      className="adm-input py-1 text-xs"
                      value={m.status}
                      onChange={async (e) => {
                        try {
                          await adminApi.updateMessageStatus(m.id, e.target.value as MessageEntry['status']);
                          await onChanged();
                          onNotify('success', 'Inquiry status updated.');
                        } catch (err) {
                          onNotify('error', err instanceof Error ? err.message : 'Update failed.');
                        }
                      }}
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="archived">Archived</option>
                    </select>
                    <Button variant="danger" size="sm" onClick={() => setPendingDelete(m)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-sm text-[var(--adm-ink-soft)]">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete inquiry?"
        message={`Remove inquiry from ${pendingDelete?.customer_name}?`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          try {
            await adminApi.deleteMessage(pendingDelete.id);
            await onChanged();
            onNotify('success', 'Inquiry deleted.');
          } catch (err) {
            onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
          } finally {
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
}
