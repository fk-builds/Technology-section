import { useState } from 'react';
import { Lock, Plus, Trash2 } from 'lucide-react';
import type { ColorPalette } from '../types.ts';
import type { ConfigViewProps } from './WebsiteViews.tsx';
import { Badge, Button, Card, Field, PageHeader, SaveButton, Toggle } from '../components/ui.tsx';

export function GlobalThemeView({ config, saving, onSaveFull }: ConfigViewProps) {
  const active = config.palettes.find((p) => p.id === config.activePaletteId) || config.palettes[0];
  const [selectedId, setSelectedId] = useState(config.activePaletteId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Theme"
        description="Choose one unified color theme across the entire workshop website and Admin Panel."
        actions={
          <SaveButton
            saving={saving}
            label="Apply Theme Live"
            onClick={() => onSaveFull({ ...config, activePaletteId: selectedId }, 'Global Theme')}
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {config.palettes.map((p) => {
          const isSelected = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                isSelected
                  ? 'border-[var(--adm-accent)] ring-2 ring-[var(--adm-accent)]/25 bg-[var(--adm-surface-solid)]'
                  : 'border-[var(--adm-line)] bg-[var(--adm-surface)] hover:border-[var(--adm-accent)]/60'
              }`}
            >
              <div className="mb-3 flex h-12 overflow-hidden rounded-xl border border-black/10">
                <div className="flex-1" style={{ background: p.bg }} />
                <div className="flex-1" style={{ background: p.surface }} />
                <div className="flex-1" style={{ background: p.ink }} />
                <div className="flex-1" style={{ background: p.accent }} />
                <div className="flex-1" style={{ background: p.wave }} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="adm-display font-bold text-[var(--adm-ink)]">{p.name}</span>
                {isSelected ? <Badge tone="accent">Active</Badge> : <Badge>{p.mode}</Badge>}
              </div>
              <p className="mt-1 text-xs text-[var(--adm-ink-muted)]">{p.description}</p>
            </button>
          );
        })}
      </div>

      {active && (
        <Card title="Current Live Theme Summary">
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="adm-mono rounded-lg border border-[var(--adm-line)] px-2.5 py-1">Mode: {active.mode}</span>
            <span className="adm-mono rounded-lg border border-[var(--adm-line)] px-2.5 py-1">Accent: {active.accent}</span>
            <span className="adm-mono rounded-lg border border-[var(--adm-line)] px-2.5 py-1">Canvas: {active.bg}</span>
            <span className="adm-mono rounded-lg border border-[var(--adm-line)] px-2.5 py-1">Wave: {active.wave}</span>
          </div>
        </Card>
      )}
    </div>
  );
}

export function ColorPaletteView({ config, saving, onSaveFull }: ConfigViewProps) {
  const [palettes, setPalettes] = useState<ColorPalette[]>(config.palettes);
  const [activeId, setActiveId] = useState(config.activePaletteId);
  const current = palettes.find((p) => p.id === activeId) || palettes[0];

  function updateField<K extends keyof ColorPalette>(key: K, val: ColorPalette[K]) {
    setPalettes(palettes.map((p) => (p.id === current.id ? { ...p, [key]: val } : p)));
  }

  function addCustom() {
    const id = `custom-${Date.now().toString(36)}`;
    const next: ColorPalette = {
      ...current,
      id,
      name: `Custom Palette ${palettes.length + 1}`,
      description: 'Custom workshop color system.',
      builtIn: false,
    };
    setPalettes([...palettes, next]);
    setActiveId(id);
  }

  const colorFields: Array<{ key: keyof ColorPalette; label: string }> = [
    { key: 'bg', label: 'Page Background' },
    { key: 'bgAlt', label: 'Secondary BG' },
    { key: 'surface', label: 'Card Surface' },
    { key: 'ink', label: 'Heading Ink' },
    { key: 'inkSoft', label: 'Body Text' },
    { key: 'inkMuted', label: 'Muted Text' },
    { key: 'line', label: 'Borders / Lines' },
    { key: 'accent', label: 'Primary Accent' },
    { key: 'notchBg', label: 'Navbar Glass' },
    { key: 'footerBg', label: 'Footer BG' },
    { key: 'wave', label: 'Wave Ribbon' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Color Palette Studio"
        description="Switch, customize, clone, or delete color palettes. Changes apply globally across all website pages (wallet & receipt printer stay protected)."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={addCustom}>
              <Plus className="h-3.5 w-3.5" /> New Palette
            </Button>
            <SaveButton
              saving={saving}
              onClick={() => onSaveFull({ ...config, palettes, activePaletteId: activeId }, 'Color Palettes')}
            />
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card title="Saved Palettes" className="xl:col-span-4">
          <div className="space-y-2">
            {palettes.map((p) => (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                  p.id === activeId ? 'border-[var(--adm-accent)] bg-[var(--adm-accent-soft)]' : 'border-[var(--adm-line)] bg-[var(--adm-surface-solid)]'
                }`}
              >
                <button type="button" onClick={() => setActiveId(p.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left">
                  <span className="h-6 w-6 shrink-0 rounded-full border border-black/15" style={{ background: p.accent }} />
                  <span className="truncate text-sm font-semibold">{p.name}</span>
                </button>
                {!p.builtIn && palettes.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const next = palettes.filter((x) => x.id !== p.id);
                      setPalettes(next);
                      if (activeId === p.id) setActiveId(next[0].id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card title={`Edit: ${current.name}`} className="xl:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2 mb-5">
            <Field label="Palette Name">
              <input className="adm-input" value={current.name} onChange={(e) => updateField('name', e.target.value)} />
            </Field>
            <Field label="Surface Mode">
              <select className="adm-input" value={current.mode} onChange={(e) => updateField('mode', e.target.value as 'light' | 'dark')}>
                <option value="light">Light Theme</option>
                <option value="dark">Dark Theme</option>
              </select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {colorFields.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-2.5 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-2.5">
                <input
                  type="color"
                  value={String(current[key] || '#000000')}
                  onChange={(e) => updateField(key, e.target.value as ColorPalette[typeof key])}
                  className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-[var(--adm-ink-soft)]">{label}</div>
                  <input
                    className="adm-mono w-full bg-transparent text-xs focus:outline-none"
                    value={String(current[key] || '')}
                    onChange={(e) => updateField(key, e.target.value as ColorPalette[typeof key])}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function TypographyView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [typo, setTypo] = useState(config.typography);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Typography"
        description="Fine-tune global font families, base text scale, and heading tracking."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('typography', typo)} />}
      />
      <Card title="Font Pairing & Scale">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display Font Family">
            <select className="adm-input" value={typo.displayFont} onChange={(e) => setTypo({ ...typo, displayFont: e.target.value })}>
              <option value="Bricolage Grotesque">Bricolage Grotesque</option>
              <option value="Space Grotesk">Space Grotesk</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Inter">Inter</option>
            </select>
          </Field>
          <Field label="Body Font Family">
            <select className="adm-input" value={typo.bodyFont} onChange={(e) => setTypo({ ...typo, bodyFont: e.target.value })}>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Inter">Inter</option>
              <option value="DM Sans">DM Sans</option>
            </select>
          </Field>
          <Field label="Monospace Font Family">
            <select className="adm-input" value={typo.monoFont} onChange={(e) => setTypo({ ...typo, monoFont: e.target.value })}>
              <option value="JetBrains Mono">JetBrains Mono</option>
              <option value="Fira Code">Fira Code</option>
              <option value="ui-monospace">System Mono</option>
            </select>
          </Field>
          <Field label="Heading Letter Spacing">
            <input className="adm-input adm-mono" value={typo.letterSpacing} onChange={(e) => setTypo({ ...typo, letterSpacing: e.target.value })} />
          </Field>
          <Field label={`Base Font Size (${typo.baseSize}px)`}>
            <input type="range" min={13} max={18} value={typo.baseSize} onChange={(e) => setTypo({ ...typo, baseSize: Number(e.target.value) })} className="w-full" />
          </Field>
          <Field label={`Heading Scale (${typo.headingScale.toFixed(2)}×)`}>
            <input type="range" min={0.85} max={1.25} step={0.05} value={typo.headingScale} onChange={(e) => setTypo({ ...typo, headingScale: Number(e.target.value) })} className="w-full" />
          </Field>
        </div>
      </Card>
    </div>
  );
}

export function LayoutSettingsView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [layout, setLayout] = useState(config.layout);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Layout Settings"
        description="Control container width, card corner radii, glassmorphism blur intensity, and motion preferences."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('layout', layout)} />}
      />
      <Card title="Geometry & Glassmorphism">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Container Width (${layout.containerWidth}px)`}>
            <input type="range" min={1040} max={1480} step={20} value={layout.containerWidth} onChange={(e) => setLayout({ ...layout, containerWidth: Number(e.target.value) })} className="w-full" />
          </Field>
          <Field label={`Card Border Radius (${layout.cardRadius}px)`}>
            <input type="range" min={8} max={36} value={layout.cardRadius} onChange={(e) => setLayout({ ...layout, cardRadius: Number(e.target.value) })} className="w-full" />
          </Field>
          <Field label={`Section Spacing (${layout.sectionGap}px)`}>
            <input type="range" min={16} max={72} value={layout.sectionGap} onChange={(e) => setLayout({ ...layout, sectionGap: Number(e.target.value) })} className="w-full" />
          </Field>
          <Field label={`Glass Blur Strength (${layout.glassBlur}px)`}>
            <input type="range" min={0} max={48} value={layout.glassBlur} onChange={(e) => setLayout({ ...layout, glassBlur: Number(e.target.value) })} className="w-full" />
          </Field>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Toggle checked={layout.stickyNavbar} onChange={(v) => setLayout({ ...layout, stickyNavbar: v })} label="Sticky Glass Navbar" />
          <Toggle checked={layout.waveFooterEnabled} onChange={(v) => setLayout({ ...layout, waveFooterEnabled: v })} label="Wave Ribbon Footer" />
          <Toggle checked={layout.motionEnabled} onChange={(v) => setLayout({ ...layout, motionEnabled: v })} label="Motion & 3D Tilt" />
        </div>
      </Card>
    </div>
  );
}

export function ResponsiveSettingsView({
  device,
  config,
  saving,
  onSaveSection,
}: ConfigViewProps & { device: 'desktop' | 'tablet' | 'mobile' }) {
  const [responsive, setResponsive] = useState(config.responsive);
  const current = responsive[device];
  const label = device.charAt(0).toUpperCase() + device.slice(1);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${label} Responsive Settings`}
        description={`Tune grid columns, hero viewport height, and horizontal padding specifically for ${device} screens.`}
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('responsive', responsive)} />}
      />
      <Card title={`${label} Breakpoint Rules`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Grid Columns">
            <select
              className="adm-input"
              value={current.columns}
              onChange={(e) => setResponsive({ ...responsive, [device]: { ...current, columns: Number(e.target.value) } })}
            >
              <option value={1}>1 Column</option>
              <option value={2}>2 Columns</option>
              <option value={3}>3 Columns</option>
              <option value={4}>4 Columns</option>
            </select>
          </Field>
          <Field label="Navigation Mode">
            <select
              className="adm-input"
              value={current.navMode}
              onChange={(e) => setResponsive({ ...responsive, [device]: { ...current, navMode: e.target.value } })}
            >
              <option value="notch-inline">Notch + Inline Links</option>
              <option value="notch-drawer">Notch + Menu Drawer</option>
            </select>
          </Field>
          <Field label="Hero Height">
            <input
              className="adm-input adm-mono"
              value={current.heroHeight}
              onChange={(e) => setResponsive({ ...responsive, [device]: { ...current, heroHeight: e.target.value } })}
            />
          </Field>
          <Field label="Horizontal Padding (px)">
            <input
              type="number"
              className="adm-input"
              value={current.paddingX}
              onChange={(e) => setResponsive({ ...responsive, [device]: { ...current, paddingX: Number(e.target.value) } })}
            />
          </Field>
        </div>
        {device === 'mobile' && (
          <div className="mt-4">
            <Toggle
              checked={responsive.mobile.showBottomBar}
              onChange={(v) => setResponsive({ ...responsive, mobile: { ...responsive.mobile, showBottomBar: v } })}
              label="Show Mobile Action Bar"
              description="Quick call / booking controls inside mobile viewports."
            />
          </div>
        )}
      </Card>
    </div>
  );
}

export function ComponentManagementView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [components, setComponents] = useState(config.components);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Component Management"
        description="Enable or pause website modules. Pricing wallet cards and the receipt printer are locked to protect existing functionality."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('components', components)} />}
      />
      <div className="grid gap-3 md:grid-cols-2">
        {components.map((cmp, idx) => (
          <div key={cmp.id} className="space-y-2 rounded-2xl border border-[var(--adm-line)] bg-[var(--adm-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">{cmp.location}</div>
              {cmp.protected && (
                <Badge tone="success">
                  <Lock className="h-3 w-3" /> Protected
                </Badge>
              )}
            </div>
            <Toggle
              checked={cmp.enabled}
              disabled={Boolean(cmp.protected)}
              onChange={(v) => setComponents(components.map((x, i) => (i === idx ? { ...x, enabled: v } : x)))}
              label={cmp.name}
              description={cmp.note}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
