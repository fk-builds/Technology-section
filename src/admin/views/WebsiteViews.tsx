import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Code2,
  Copy,
  Image as ImageIcon,
  Link2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminApi } from '../api.ts';
import type {
  CenterFlowConfig,
  CenterFlowNode,
  CustomScript,
  MediaAsset,
  NavItem,
  PageRecord,
  SectionRecord,
  SeoRecord,
  SiteCmsConfig,
  WaveCard,
} from '../types.ts';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  PageHeader,
  SaveButton,
  Toggle,
  safeImageSrc,
} from '../components/ui.tsx';

export interface ConfigViewProps {
  config: SiteCmsConfig;
  saving: boolean;
  onSaveSection: <K extends keyof SiteCmsConfig>(section: K, value: SiteCmsConfig[K]) => Promise<void>;
  onSaveFull: (next: SiteCmsConfig, label: string) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function GeneralSettingsView({ config, saving, onSaveFull }: ConfigViewProps) {
  const [general, setGeneral] = useState(config.general);
  const [brand, setBrand] = useState(config.brand);

  return (
    <div className="space-y-6">
      <PageHeader
        title="General Settings"
        description="Core workshop identity, logo & favicon assets, site availability, and privacy controls."
        actions={
          <SaveButton
            saving={saving}
            onClick={() => onSaveFull({ ...config, general, brand }, 'General Settings')}
          />
        }
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Brand Identity & Logos" subtitle="Synced live across the header, footer, and metadata">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Workshop Full Name">
              <input className="adm-input" value={brand.name} onChange={(e) => setBrand({ ...brand, name: e.target.value })} />
            </Field>
            <Field label="Short Name">
              <input className="adm-input" value={brand.shortName} onChange={(e) => setBrand({ ...brand, shortName: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Tagline">
                <input className="adm-input" value={brand.tagline} onChange={(e) => setBrand({ ...brand, tagline: e.target.value })} />
              </Field>
            </div>
            <Field label="Navbar Logo URL">
              <input className="adm-input" value={brand.logo} onChange={(e) => setBrand({ ...brand, logo: e.target.value })} />
            </Field>
            <Field label="3D HD Logo URL">
              <input className="adm-input" value={brand.logoHd} onChange={(e) => setBrand({ ...brand, logoHd: e.target.value })} />
            </Field>
            <Field label="Favicon URL">
              <input className="adm-input" value={brand.favicon} onChange={(e) => setBrand({ ...brand, favicon: e.target.value })} />
            </Field>
            <div className="flex items-center gap-3 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-bg-alt)]/50 p-3">
              <img src={safeImageSrc(brand.logoHd)} alt="Logo preview" className="h-12 w-12 object-contain" />
              <div className="text-xs text-[var(--adm-ink-muted)]">Frameless 3D logo preview</div>
            </div>
          </div>
        </Card>

        <Card title="Site Availability & Preferences" subtitle="Control maintenance banner, currency, and tracking">
          <div className="space-y-4">
            <Field label="Website Status">
              <select
                className="adm-input"
                value={general.siteStatus}
                onChange={(e) => setGeneral({ ...general, siteStatus: e.target.value as 'online' | 'maintenance' })}
              >
                <option value="online">Online — Publicly Accessible</option>
                <option value="maintenance">Maintenance Mode — Banner Shown</option>
              </select>
            </Field>
            <Field label="Maintenance Banner Message">
              <textarea
                rows={2}
                className="adm-input"
                value={general.maintenanceMessage}
                onChange={(e) => setGeneral({ ...general, maintenanceMessage: e.target.value })}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Timezone">
                <input className="adm-input" value={general.timezone} onChange={(e) => setGeneral({ ...general, timezone: e.target.value })} />
              </Field>
              <Field label="Currency">
                <input className="adm-input" value={general.currency} onChange={(e) => setGeneral({ ...general, currency: e.target.value })} />
              </Field>
              <Field label="Language">
                <input className="adm-input" value={general.language} onChange={(e) => setGeneral({ ...general, language: e.target.value })} />
              </Field>
            </div>
            <Toggle
              checked={general.analyticsEnabled}
              onChange={(v) => setGeneral({ ...general, analyticsEnabled: v })}
              label="First-Party Visitor Analytics"
              description="Record real page views, traffic sources, and device types on the server."
            />
            <Toggle
              checked={general.cookieNoticeEnabled}
              onChange={(v) => setGeneral({ ...general, cookieNoticeEnabled: v })}
              label="Privacy Notice Strip"
              description="Display a compact footer privacy banner to visitors."
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

export function HomepageManagementView({ config, saving, onSaveFull }: ConfigViewProps) {
  const [slides, setSlides] = useState(config.heroSlides);
  const [specialists, setSpecialists] = useState(config.specialists);
  const [gallery, setGallery] = useState(config.gallery);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homepage Management"
        description="Edit hero showroom slides, workshop specialists, and landing gallery photos shown on the main page."
        actions={
          <SaveButton
            saving={saving}
            onClick={() => onSaveFull({ ...config, heroSlides: slides, specialists, gallery }, 'Homepage Content')}
          />
        }
      />

      <Card
        title="Hero Showroom Slides"
        subtitle="Headline words and subtitles cycled in the hero showcase"
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setSlides([
                ...slides,
                { id: `hs-${Date.now()}`, word: 'SERVICE', title: 'New Highlight', subtitle: 'Describe this highlight' },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Slide
          </Button>
        }
      >
        <div className="space-y-3">
          {slides.map((sl, idx) => (
            <div key={sl.id} className="grid gap-3 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3.5 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <Field label="Display Word">
                  <input
                    className="adm-input"
                    value={sl.word}
                    onChange={(e) => setSlides(slides.map((x, i) => (i === idx ? { ...x, word: e.target.value } : x)))}
                  />
                </Field>
              </div>
              <div className="sm:col-span-4">
                <Field label="Slide Title">
                  <input
                    className="adm-input"
                    value={sl.title}
                    onChange={(e) => setSlides(slides.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))}
                  />
                </Field>
              </div>
              <div className="sm:col-span-4">
                <Field label="Subtitle">
                  <input
                    className="adm-input"
                    value={sl.subtitle}
                    onChange={(e) => setSlides(slides.map((x, i) => (i === idx ? { ...x, subtitle: e.target.value } : x)))}
                  />
                </Field>
              </div>
              <div className="flex items-end justify-end sm:col-span-1">
                <Button variant="danger" size="sm" onClick={() => setSlides(slides.filter((_, i) => i !== idx))} aria-label="Remove slide">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Workshop Specialists"
        subtitle="Technicians displayed in the Specialists card grid"
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setSpecialists([
                ...specialists,
                { id: `sp-${Date.now()}`, name: 'Technician', role: 'Specialist', bio: '', phone: '', wa: '', img: '/imgs/tech1.jpg' },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Specialist
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {specialists.map((sp, idx) => (
            <div key={sp.id} className="space-y-3 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <img src={safeImageSrc(sp.img)} alt={sp.name} className="h-10 w-10 rounded-full object-cover" />
                  <div className="text-sm font-bold">{sp.name || 'New Specialist'}</div>
                </div>
                <Button variant="danger" size="sm" onClick={() => setSpecialists(specialists.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name">
                  <input className="adm-input" value={sp.name} onChange={(e) => setSpecialists(specialists.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} />
                </Field>
                <Field label="Role">
                  <input className="adm-input" value={sp.role} onChange={(e) => setSpecialists(specialists.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))} />
                </Field>
                <Field label="Phone">
                  <input className="adm-input" value={sp.phone} onChange={(e) => setSpecialists(specialists.map((x, i) => (i === idx ? { ...x, phone: e.target.value } : x)))} />
                </Field>
                <Field label="WhatsApp (digits)">
                  <input className="adm-input" value={sp.wa} onChange={(e) => setSpecialists(specialists.map((x, i) => (i === idx ? { ...x, wa: e.target.value } : x)))} />
                </Field>
              </div>
              <Field label="Photo URL">
                <input className="adm-input" value={sp.img} onChange={(e) => setSpecialists(specialists.map((x, i) => (i === idx ? { ...x, img: e.target.value } : x)))} />
              </Field>
              <Field label="Bio">
                <textarea rows={2} className="adm-input" value={sp.bio} onChange={(e) => setSpecialists(specialists.map((x, i) => (i === idx ? { ...x, bio: e.target.value } : x)))} />
              </Field>
            </div>
          ))}
        </div>
      </Card>

      <Card
        title="Landing Gallery Photos"
        subtitle="Manage workshop photography shown on Home & Gallery"
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setGallery([
                ...gallery,
                { id: `gal-${Date.now()}`, title: 'New Photo', caption: '', src: '/imgs/hero.jpg', href: '/work/', category: 'Workshop', published: true },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Photo
          </Button>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.map((g, idx) => (
            <div key={g.id} className="space-y-2.5 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3">
              <img src={safeImageSrc(g.src)} alt={g.title} className="h-32 w-full rounded-lg object-cover" />
              <input
                className="adm-input text-xs"
                value={g.title}
                placeholder="Title"
                onChange={(e) => setGallery(gallery.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))}
              />
              <input
                className="adm-input text-xs"
                value={g.src}
                placeholder="Image URL"
                onChange={(e) => setGallery(gallery.map((x, i) => (i === idx ? { ...x, src: e.target.value } : x)))}
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={g.published}
                    onChange={(e) => setGallery(gallery.map((x, i) => (i === idx ? { ...x, published: e.target.checked } : x)))}
                  />
                  Published
                </label>
                <Button variant="danger" size="sm" onClick={() => setGallery(gallery.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function HeaderNavView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [nav, setNav] = useState(config.nav);

  function moveItem(index: number, delta: number) {
    const next = [...nav.items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setNav({ ...nav, items: next });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Header & Navigation"
        description="Manage the frosted glass notch navbar items, order, visibility, and primary Booking CTA button."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('nav', nav)} />}
      />

      <Card title="Primary CTA Button" subtitle="Shown at the right end of the navbar and top of the expanded menu">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Button Label">
            <input className="adm-input" value={nav.ctaLabel} onChange={(e) => setNav({ ...nav, ctaLabel: e.target.value })} />
          </Field>
          <Field label="Button Link">
            <input className="adm-input" value={nav.ctaHref} onChange={(e) => setNav({ ...nav, ctaHref: e.target.value })} />
          </Field>
        </div>
      </Card>

      <Card
        title="Navigation Links"
        subtitle="Reviews stays hidden from top nav while testimonials remain visible on the landing page."
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setNav({
                ...nav,
                items: [...nav.items, { key: `lnk-${Date.now()}`, label: 'New Link', href: '/', spa: '', enabled: true }],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Link
          </Button>
        }
      >
        <div className="space-y-2.5">
          {nav.items.map((item: NavItem, idx: number) => (
            <div key={item.key} className="grid items-center gap-2 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <input
                  className="adm-input text-xs"
                  value={item.label}
                  onChange={(e) => setNav({ ...nav, items: nav.items.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)) })}
                />
              </div>
              <div className="sm:col-span-5">
                <input
                  className="adm-input adm-mono text-xs"
                  value={item.href}
                  onChange={(e) => setNav({ ...nav, items: nav.items.map((x, i) => (i === idx ? { ...x, href: e.target.value } : x)) })}
                />
              </div>
              <div className="flex items-center justify-end gap-1.5 sm:col-span-3">
                <label className="mr-1 flex items-center gap-1 text-xs">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(e) => setNav({ ...nav, items: nav.items.map((x, i) => (i === idx ? { ...x, enabled: e.target.checked } : x)) })}
                  />
                  Show
                </label>
                <Button variant="ghost" size="sm" onClick={() => moveItem(idx, -1)} aria-label="Move up">
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => moveItem(idx, 1)} aria-label="Move down">
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
                <Button variant="danger" size="sm" onClick={() => setNav({ ...nav, items: nav.items.filter((_, i) => i !== idx) })} aria-label="Delete link">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function FooterManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [footer, setFooter] = useState(config.footer);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Footer Management"
        description="Edit Agenciex wave footer copyright, note, Admin link visibility, and moving wave ribbon cards."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('footer', footer)} />}
      />

      <Card title="Footer Text & Visibility">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Copyright Brand Name">
            <input className="adm-input" value={footer.copyrightName} onChange={(e) => setFooter({ ...footer, copyrightName: e.target.value })} />
          </Field>
          <Field label="Footer Note">
            <input className="adm-input" value={footer.note} onChange={(e) => setFooter({ ...footer, note: e.target.value })} />
          </Field>
        </div>
        <div className="mt-4">
          <Toggle
            checked={footer.showAdminLink}
            onChange={(v) => setFooter({ ...footer, showAdminLink: v })}
            label="Show Admin Link in Footer"
            description="Only toggles visibility — server authentication still blocks unauthorized access."
          />
        </div>
      </Card>

      <Card
        title="Wave Ribbon Cards"
        subtitle="Cards floating along the moving sine wave inside the footer"
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setFooter({
                ...footer,
                waveCards: [...footer.waveCards, { src: '/imgs/hero.jpg', alt: 'Workshop', label: 'New Card', href: '/work/', kind: '' }],
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Card
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {footer.waveCards.map((c: WaveCard, idx: number) => (
            <div key={idx} className="space-y-2.5 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3.5">
              <div className="flex items-center gap-3">
                <img src={safeImageSrc(c.src)} alt={c.alt} className="h-12 w-12 rounded-lg object-cover" />
                <input
                  className="adm-input text-xs"
                  value={c.label}
                  onChange={(e) => setFooter({ ...footer, waveCards: footer.waveCards.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)) })}
                  placeholder="Label"
                />
                <Button variant="danger" size="sm" onClick={() => setFooter({ ...footer, waveCards: footer.waveCards.filter((_, i) => i !== idx) })}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <input
                className="adm-input adm-mono text-xs"
                value={c.src}
                onChange={(e) => setFooter({ ...footer, waveCards: footer.waveCards.map((x, i) => (i === idx ? { ...x, src: e.target.value } : x)) })}
                placeholder="Image URL"
              />
              <input
                className="adm-input adm-mono text-xs"
                value={c.href}
                onChange={(e) => setFooter({ ...footer, waveCards: footer.waveCards.map((x, i) => (i === idx ? { ...x, href: e.target.value } : x)) })}
                placeholder="Target link"
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function PagesManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [pages, setPages] = useState<PageRecord[]>(config.pages);
  const [search, setSearch] = useState('');
  const filtered = pages.filter((p) => `${p.title} ${p.slug}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pages Management"
        description="Track every website route, update titles & descriptions, and manage publish state."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setPages([
                  ...pages,
                  {
                    id: `pg-${Date.now()}`,
                    slug: '/new-page/',
                    title: 'New Page',
                    description: 'Describe this page',
                    status: 'draft',
                    updatedAt: new Date().toISOString(),
                    inNav: false,
                  },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Page
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('pages', pages)} />
          </>
        }
      />

      <Card>
        <div className="mb-4 max-w-xs">
          <input className="adm-input" placeholder="Search pages…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="space-y-3">
          {filtered.map((pg) => {
            const idx = pages.findIndex((x) => x.id === pg.id);
            return (
              <div key={pg.id} className="grid gap-3 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-4 md:grid-cols-12">
                <div className="md:col-span-3">
                  <Field label="Title">
                    <input className="adm-input text-xs" value={pg.title} onChange={(e) => setPages(pages.map((x, i) => (i === idx ? { ...x, title: e.target.value, updatedAt: new Date().toISOString() } : x)))} />
                  </Field>
                </div>
                <div className="md:col-span-3">
                  <Field label="Route Slug">
                    <input className="adm-input adm-mono text-xs" value={pg.slug} onChange={(e) => setPages(pages.map((x, i) => (i === idx ? { ...x, slug: e.target.value } : x)))} />
                  </Field>
                </div>
                <div className="md:col-span-3">
                  <Field label="Description">
                    <input className="adm-input text-xs" value={pg.description} onChange={(e) => setPages(pages.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} />
                  </Field>
                </div>
                <div className="flex items-end justify-between gap-2 md:col-span-3">
                  <select
                    className="adm-input text-xs"
                    value={pg.status}
                    onChange={(e) => setPages(pages.map((x, i) => (i === idx ? { ...x, status: e.target.value as 'published' | 'draft' } : x)))}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  <Button variant="danger" size="sm" onClick={() => setPages(pages.filter((_, i) => i !== idx))}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function SectionsManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [sections, setSections] = useState<SectionRecord[]>(
    [...config.sections].sort((a, b) => a.order - b.order),
  );

  function move(idx: number, delta: number) {
    const next = [...sections];
    const target = idx + delta;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSections(next.map((s, i) => ({ ...s, order: i + 1 })));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sections Management"
        description="Edit landing page section headings, toggle visibility, and reorder sections."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('sections', sections)} />}
      />

      <div className="space-y-3">
        {sections.map((sec, idx) => (
          <Card key={sec.id} className="p-4">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-2">
                <Field label="Eyebrow">
                  <input className="adm-input text-xs" value={sec.eyebrow} onChange={(e) => setSections(sections.map((x, i) => (i === idx ? { ...x, eyebrow: e.target.value } : x)))} />
                </Field>
              </div>
              <div className="md:col-span-3">
                <Field label="Section Title">
                  <input className="adm-input text-xs" value={sec.title} onChange={(e) => setSections(sections.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} />
                </Field>
              </div>
              <div className="md:col-span-4">
                <Field label="Subtitle">
                  <input className="adm-input text-xs" value={sec.subtitle} onChange={(e) => setSections(sections.map((x, i) => (i === idx ? { ...x, subtitle: e.target.value } : x)))} />
                </Field>
              </div>
              <div className="flex items-end justify-end gap-1.5 md:col-span-3">
                <label className="mr-1 flex items-center gap-1 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={sec.visible}
                    onChange={(e) => setSections(sections.map((x, i) => (i === idx ? { ...x, visible: e.target.checked } : x)))}
                  />
                  Visible
                </label>
                <Button variant="ghost" size="sm" onClick={() => move(idx, -1)} aria-label="Move up">
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => move(idx, 1)} aria-label="Move down">
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SeoManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [seo, setSeo] = useState<SeoRecord[]>(config.seo);

  return (
    <div className="space-y-6">
      <PageHeader
        title="SEO Management"
        description="Configure meta titles, descriptions, OpenGraph cards, robots directives, and canonical paths per page."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setSeo([
                  ...seo,
                  {
                    slug: '/about/',
                    title: 'About — Shehzad Auto Tuning Workshop',
                    description: '',
                    ogTitle: '',
                    ogDescription: '',
                    robots: 'index,follow',
                    canonical: '/about/',
                  },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add SEO Entry
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('seo', seo)} />
          </>
        }
      />

      <div className="space-y-4">
        {seo.map((row, idx) => (
          <Card key={`${row.slug}-${idx}`} title={row.slug || '/'} action={<Button variant="danger" size="sm" onClick={() => setSeo(seo.filter((_, i) => i !== idx))}><Trash2 className="h-3.5 w-3.5" /></Button>}>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Page Path">
                <input className="adm-input adm-mono text-xs" value={row.slug} onChange={(e) => setSeo(seo.map((x, i) => (i === idx ? { ...x, slug: e.target.value } : x)))} />
              </Field>
              <Field label="Robots Directive">
                <input className="adm-input adm-mono text-xs" value={row.robots} onChange={(e) => setSeo(seo.map((x, i) => (i === idx ? { ...x, robots: e.target.value } : x)))} />
              </Field>
              <Field label="SEO Title">
                <input className="adm-input" value={row.title} onChange={(e) => setSeo(seo.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} />
              </Field>
              <Field label="OpenGraph Title">
                <input className="adm-input" value={row.ogTitle} onChange={(e) => setSeo(seo.map((x, i) => (i === idx ? { ...x, ogTitle: e.target.value } : x)))} />
              </Field>
              <Field label="Meta Description">
                <textarea rows={2} className="adm-input" value={row.description} onChange={(e) => setSeo(seo.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} />
              </Field>
              <Field label="OpenGraph Description">
                <textarea rows={2} className="adm-input" value={row.ogDescription} onChange={(e) => setSeo(seo.map((x, i) => (i === idx ? { ...x, ogDescription: e.target.value } : x)))} />
              </Field>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function MediaLibraryView({
  media,
  onMediaChanged,
  onNotify,
}: {
  media: MediaAsset[];
  onMediaChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [linkName, setLinkName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState<MediaAsset | null>(null);

  const filtered = media.filter((m) => `${m.name} ${m.type} ${m.url}`.toLowerCase().includes(filter.toLowerCase()));

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      onNotify('error', 'Image must be 3.5 MB or smaller.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });
      await adminApi.uploadMedia(file.name, dataUrl, 'image');
      await onMediaChanged();
      onNotify('success', 'Image uploaded securely to media library.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleAddLink(e: React.FormEvent) {
    e.preventDefault();
    if (!linkUrl.trim()) return;
    try {
      await adminApi.addMediaLink(linkName || 'External Image', linkUrl.trim(), 'image');
      setLinkName('');
      setLinkUrl('');
      await onMediaChanged();
      onNotify('success', 'Media link added.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not add link.');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Upload verified PNG, JPG, WEBP, or GIF files (max 3.5 MB) or attach external HTTPS image URLs."
        actions={
          <>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFileChange} />
            <Button loading={uploading} onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" /> Upload Image
            </Button>
          </>
        }
      />

      <Card title="Add External Image Link">
        <form onSubmit={handleAddLink} className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <input className="adm-input" placeholder="Image label" value={linkName} onChange={(e) => setLinkName(e.target.value)} />
          </div>
          <div className="sm:col-span-6">
            <input className="adm-input adm-mono" placeholder="https://example.com/photo.jpg" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" className="w-full">
              <Link2 className="h-4 w-4" /> Add
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title={`Stored Assets (${filtered.length})`}
        action={<input className="adm-input w-56 py-1.5 text-xs" placeholder="Filter media…" value={filter} onChange={(e) => setFilter(e.target.value)} />}
      >
        {filtered.length === 0 ? (
          <EmptyState icon={<ImageIcon className="h-8 w-8" />} title="No matching assets" description="Upload an image or clear your filter." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-2xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)]">
                <div className="flex h-36 items-center justify-center bg-[var(--adm-bg-alt)] p-2">
                  <img src={safeImageSrc(m.url)} alt={m.name} className="max-h-full max-w-full object-contain" />
                </div>
                <div className="space-y-2 p-3">
                  <div className="truncate text-xs font-semibold">{m.name}</div>
                  <div className="flex items-center justify-between gap-1">
                    <Badge tone="neutral">{m.source}</Badge>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard?.writeText(m.url);
                          onNotify('info', 'Image URL copied.');
                        }}
                        aria-label="Copy URL"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setPendingDelete(m)} aria-label="Delete asset">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete media asset?"
        message={`Remove "${pendingDelete?.name}" from your library? Uploaded files are also deleted from server storage.`}
        confirmLabel="Delete Asset"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return;
          try {
            await adminApi.deleteMedia(pendingDelete.id);
            await onMediaChanged();
            onNotify('success', 'Asset deleted.');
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

export function CustomScriptsView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [scripts, setScripts] = useState<CustomScript[]>(config.customScripts);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Custom Scripts"
        description="Owner-only managed snippets (e.g. analytics verification meta or approved embeds). Only add code you trust."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setScripts([
                  ...scripts,
                  {
                    id: `scr-${Date.now()}`,
                    name: 'Custom Snippet',
                    placement: 'head',
                    code: '',
                    enabled: false,
                    updatedAt: new Date().toISOString(),
                  },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Script
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('customScripts', scripts)} />
          </>
        }
      />

      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
        <strong>Security notice:</strong> Custom scripts execute on public website pages. They are disabled by default and restricted strictly to authenticated owner updates.
      </div>

      {scripts.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Code2 className="h-8 w-8" />}
            title="No custom scripts added"
            description="Keep the site lightweight, or add an approved verification or tracking snippet when needed."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {scripts.map((s, idx) => (
            <Card
              key={s.id}
              title={s.name}
              action={
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={s.enabled}
                      onChange={(e) => setScripts(scripts.map((x, i) => (i === idx ? { ...x, enabled: e.target.checked } : x)))}
                    />
                    Enabled
                  </label>
                  <Button variant="danger" size="sm" onClick={() => setScripts(scripts.filter((_, i) => i !== idx))}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name">
                  <input className="adm-input" value={s.name} onChange={(e) => setScripts(scripts.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} />
                </Field>
                <Field label="Placement">
                  <select className="adm-input" value={s.placement} onChange={(e) => setScripts(scripts.map((x, i) => (i === idx ? { ...x, placement: e.target.value as 'head' | 'body_end' } : x)))}>
                    <option value="head">Document &lt;head&gt;</option>
                    <option value="body_end">Before &lt;/body&gt;</option>
                  </select>
                </Field>
              </div>
              <div className="mt-3">
                <Field label="Snippet Code">
                  <textarea
                    rows={4}
                    className="adm-input adm-mono text-xs"
                    value={s.code}
                    onChange={(e) => setScripts(scripts.map((x, i) => (i === idx ? { ...x, code: e.target.value, updatedAt: new Date().toISOString() } : x)))}
                  />
                </Field>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

const DEFAULT_FLOW_FALLBACK: CenterFlowConfig = {
  hubLabel: 'Shehzad Tuning',
  hubCaption: 'Full & Custom Hub',
  hubLogo: '/logo-3d-hd.png',
  accentColor: '#d9381e',
  nodes: [
    {
      id: 'obd',
      side: 'left',
      title: 'OBD-II Diagnostics',
      sub: 'Live scan & codes',
      tag: 'Diagnostics',
      desc: 'Connect the Launch X431 scanner to read engine fault codes, fuel trims, and live sensor readings before work begins.',
      href: '/services/obd-diagnostics/',
      cta: 'View Diagnostics',
      iconSrc: '/site/icons3d/icon_3d_dashboard.png',
    },
    {
      id: 'injectors',
      side: 'left',
      title: 'Injectors & Plugs',
      sub: 'Ultrasonic clean',
      tag: 'Fuel & Ignition',
      desc: 'Clean fuel injectors in an ultrasonic bath, compare spray balance across four glass cylinders, and inspect spark plugs.',
      href: '/services/throttle-injector-cleaning/',
      cta: 'View Service',
      iconSrc: '/site/icons3d/icon_3d_settings.png',
    },
    {
      id: 'full-tuning',
      side: 'left',
      title: 'Full Engine Tuning',
      sub: 'Complete tune-up',
      tag: 'Full Tuning',
      desc: 'Complete mechanical and computerized engine tuning: throttle body, injectors, spark plugs, tappet clearance, and final scan.',
      href: '/services/computer-engine-tuning/',
      cta: 'Explore Full Tuning',
      iconSrc: '/site/icons3d/icon_3d_wrench.png',
    },
    {
      id: 'custom-tuning',
      side: 'right',
      title: 'Custom Tuning',
      sub: 'Built to your car',
      tag: 'Custom Tuning',
      desc: 'Tailored air-fuel, throttle response, idle, and performance tuning set up specifically for your vehicle make, model, and driving style.',
      href: '/services/#catalog',
      cta: 'Request Custom Tune',
      iconSrc: '/site/icons3d/icon_3d_palette.png',
    },
    {
      id: 'pricing',
      side: 'right',
      title: 'Packages & Rates',
      sub: 'Rs. 1,000 – 4,000',
      tag: 'Transparent Pricing',
      desc: 'Clear upfront rates covering basic computer scans, complete EFI service, full 7-step tuning, and custom job quotes.',
      href: '/pricing/',
      cta: 'See Pricing',
      iconSrc: '/site/icons3d/icon_3d_pricing.png',
    },
    {
      id: 'book',
      side: 'right',
      title: 'Book a Visit',
      sub: '9:30 AM – 7:00 PM',
      tag: 'Direct Booking',
      desc: 'Send an appointment request online or call Shehzad directly to confirm a bay slot before visiting Hayatabad.',
      href: '/book-appointment',
      cta: 'Book Appointment',
    },
  ],
};

export function CenterFlowManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [flow, setFlow] = useState<CenterFlowConfig>(config.centerFlow || DEFAULT_FLOW_FALLBACK);

  const updateNode = (idx: number, patch: Partial<CenterFlowNode>) => {
    setFlow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n, i) => (i === idx ? { ...n, ...patch } : n)),
    }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Center Flow Hub"
        description="Control the interactive curved-connector hub on the homepage, including Full Tuning and Custom Tuning nodes shown on both desktop and mobile."
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setFlow((prev) => ({
                  ...prev,
                  nodes: [
                    ...prev.nodes,
                    {
                      id: `node-${Date.now()}`,
                      side: prev.nodes.filter((x) => x.side === 'left').length <= prev.nodes.filter((x) => x.side === 'right').length ? 'left' : 'right',
                      title: 'Custom Tuning Option',
                      sub: 'Tailored setup',
                      tag: 'Custom Tuning',
                      desc: 'Describe what this workshop service or tuning step does for customers.',
                      href: '/services/#catalog',
                      cta: 'Learn More',
                      iconSrc: '/site/icons3d/icon_3d_wrench.png',
                    },
                  ],
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Node
            </Button>
            <SaveButton saving={saving} onClick={() => onSaveSection('centerFlow', flow)} />
          </>
        }
      />

      <Card title="Central Hub Settings" subtitle="Shown at the center of the glowing curved flow lines">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Hub Label">
            <input className="adm-input" value={flow.hubLabel} onChange={(e) => setFlow({ ...flow, hubLabel: e.target.value })} />
          </Field>
          <Field label="Hub Caption">
            <input className="adm-input" value={flow.hubCaption} onChange={(e) => setFlow({ ...flow, hubCaption: e.target.value })} />
          </Field>
          <Field label="Hub Logo URL">
            <input className="adm-input adm-mono text-xs" value={flow.hubLogo} onChange={(e) => setFlow({ ...flow, hubLogo: e.target.value })} />
          </Field>
          <Field label="Pulse Accent Color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={flow.accentColor}
                onChange={(e) => setFlow({ ...flow, accentColor: e.target.value })}
                className="h-9 w-11 cursor-pointer rounded-lg border border-[var(--adm-line)] bg-transparent p-0.5"
              />
              <input
                className="adm-input adm-mono text-xs"
                value={flow.accentColor}
                onChange={(e) => setFlow({ ...flow, accentColor: e.target.value })}
              />
            </div>
          </Field>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        {flow.nodes.map((node, idx) => (
          <Card
            key={node.id}
            title={node.title || `Node ${idx + 1}`}
            action={
              <div className="flex items-center gap-2">
                <Badge tone={node.side === 'left' ? 'neutral' : 'accent'}>
                  {node.side === 'left' ? 'Left / Top' : 'Right / Bottom'}
                </Badge>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={flow.nodes.length <= 2}
                  onClick={() => setFlow((prev) => ({ ...prev, nodes: prev.nodes.filter((_, i) => i !== idx) }))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title">
                <input className="adm-input" value={node.title} onChange={(e) => updateNode(idx, { title: e.target.value })} />
              </Field>
              <Field label="Side (Desktop / Mobile)">
                <select
                  className="adm-input"
                  value={node.side}
                  onChange={(e) => updateNode(idx, { side: e.target.value === 'right' ? 'right' : 'left' })}
                >
                  <option value="left">Left (Desktop) / Top (Mobile)</option>
                  <option value="right">Right (Desktop) / Bottom (Mobile)</option>
                </select>
              </Field>
              <Field label="Subtitle">
                <input className="adm-input" value={node.sub} onChange={(e) => updateNode(idx, { sub: e.target.value })} />
              </Field>
              <Field label="Category Tag">
                <input className="adm-input" value={node.tag} onChange={(e) => updateNode(idx, { tag: e.target.value })} />
              </Field>
              <Field label="Link URL">
                <input className="adm-input adm-mono text-xs" value={node.href} onChange={(e) => updateNode(idx, { href: e.target.value })} />
              </Field>
              <Field label="Button Label">
                <input className="adm-input" value={node.cta} onChange={(e) => updateNode(idx, { cta: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="3D Icon URL (optional)">
                  <input className="adm-input adm-mono text-xs" value={node.iconSrc || ''} placeholder="/site/icons3d/icon_3d_wrench.png" onChange={(e) => updateNode(idx, { iconSrc: e.target.value || undefined })} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Detail Description">
                  <textarea rows={2} className="adm-input text-xs" value={node.desc} onChange={(e) => updateNode(idx, { desc: e.target.value })} />
                </Field>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
