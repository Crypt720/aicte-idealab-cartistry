import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { getSareeFilterMeta, getSarees } from '../services/sareeService';
import { SareeCard } from '../components/saree/SareeCard';
import { Button } from '../components/ui/Button';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Loader } from '../components/ui/Loader';

const INITIAL_META = {
  fabrics: [],
  occasions: [],
  regions: [],
  colours: [],
  collections: [],
};

export function Collection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sarees, setSarees] = useState([]);
  const [meta, setMeta] = useState(INITIAL_META);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = useMemo(
    () => ({
      fabric: searchParams.get('fabric') || 'All',
      occasion: searchParams.get('occasion') || 'All',
      region: searchParams.get('region') || 'All',
      colour: searchParams.get('colour') || 'All',
      collection: searchParams.get('collection') || 'All',
      sort: searchParams.get('sort') || 'featured',
      search: searchParams.get('search') || '',
    }),
    [searchParams]
  );

  useEffect(() => {
    getSareeFilterMeta().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getSarees(filters)
      .then((res) => {
        if (active) setSarees(res.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filters]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'featured') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => {
    setSearchParams({}, { replace: true });
  };

  const activeChips = [
    filters.collection !== 'All' && { key: 'collection', label: filters.collection },
    filters.fabric !== 'All' && { key: 'fabric', label: filters.fabric },
    filters.occasion !== 'All' && { key: 'occasion', label: filters.occasion },
    filters.region !== 'All' && { key: 'region', label: filters.region },
    filters.colour !== 'All' && { key: 'colour', label: filters.colour },
    filters.search && { key: 'search', label: `"${filters.search}"` },
  ].filter(Boolean);

  const FilterGroups = () => (
    <>
      <div className="filter-group">
        <span className="filter-group-title">Designer Collection</span>
        {['All', ...meta.collections].map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-option-btn ${filters.collection === item ? 'is-selected' : ''}`}
            onClick={() => updateFilter('collection', item)}
          >
            <span>{item}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        <span className="filter-group-title">Fabric</span>
        {['All', ...meta.fabrics].map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-option-btn ${filters.fabric === item ? 'is-selected' : ''}`}
            onClick={() => updateFilter('fabric', item)}
          >
            <span>{item}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        <span className="filter-group-title">Occasion</span>
        {['All', ...meta.occasions].map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-option-btn ${filters.occasion === item ? 'is-selected' : ''}`}
            onClick={() => updateFilter('occasion', item)}
          >
            <span>{item}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        <span className="filter-group-title">Region</span>
        {['All', ...meta.regions].map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-option-btn ${filters.region === item ? 'is-selected' : ''}`}
            onClick={() => updateFilter('region', item)}
          >
            <span>{item}</span>
          </button>
        ))}
      </div>

      <div className="filter-group">
        <span className="filter-group-title">Colour Palette</span>
        {['All', ...meta.colours].map((item) => (
          <button
            key={item}
            type="button"
            className={`filter-option-btn ${filters.colour === item ? 'is-selected' : ''}`}
            onClick={() => updateFilter('colour', item)}
          >
            <span>{item}</span>
          </button>
        ))}
      </div>
    </>
  );

  return (
    <div className="container section-space" style={{ paddingTop: 'clamp(2rem, 4vw, 3.5rem)' }}>
      {/* Page Header + Category Quick Strip */}
      <div className="reveal-up">
        <span className="eyebrow">The Saree Archive</span>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '1.25rem',
            marginTop: '0.75rem',
          }}
        >
          <h1 style={{ fontSize: 'var(--text-3xl)' }}>
            Handloom <em>editions</em> &amp; living weaves.
          </h1>
          <p style={{ maxWidth: '28rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Each saree is photographed for silhouette and weave texture—ready to customize in 2D or preview in AR before contacting our atelier.
          </p>
        </div>

        {/* Easy Category Navigation */}
        <div className="tab-strip" style={{ marginTop: '1.75rem' }}>
          {['All', ...meta.collections].map((col) => (
            <button
              key={col}
              type="button"
              className={`tab-pill ${filters.collection === col ? 'is-active' : ''}`}
              onClick={() => updateFilter('collection', col)}
            >
              {col === 'All' ? 'All Collections' : col}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Sticky Filter Sidebar + Editorial Grid */}
      <div className="collection-shell" style={{ marginTop: '2.5rem' }}>
        <GlassPanel as="aside" className="filter-sidebar" aria-label="Collection Filters">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>Refine</span>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={resetAll}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-wine)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
          <FilterGroups />
        </GlassPanel>

        <div>
          {/* Toolbar */}
          <div className="collection-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', flex: 1 }}>
              <Button
                variant="glass"
                size="sm"
                className="mobile-filter-trigger"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal size={14} />
                <span>Filters{activeChips.length ? ` (${activeChips.length})` : ''}</span>
              </Button>

              <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '320px' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="search"
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  placeholder="Search weave, region, silk..."
                  aria-label="Search sarees"
                  className="field-input"
                  style={{ paddingLeft: '2.3rem', minHeight: '40px' }}
                />
              </div>

              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                {loading ? 'Loading...' : `${sarees.length} ${sarees.length === 1 ? 'piece' : 'pieces'}`}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <label htmlFor="collection-sort" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                Sort
              </label>
              <select
                id="collection-sort"
                value={filters.sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="field-input"
                style={{ width: 'auto', minHeight: '40px', paddingBlock: '0.4rem' }}
              >
                <option value="featured">Editorial Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="craft-hours">Craftsmanship Hours</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="badge badge-wine"
                  style={{ cursor: 'pointer', paddingBlock: '0.35rem' }}
                  onClick={() => updateFilter(chip.key, chip.key === 'search' ? '' : 'All')}
                >
                  <span>{chip.label}</span>
                  <X size={12} />
                </button>
              ))}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div style={{ paddingBlock: '4rem', display: 'flex', justifyContent: 'center' }}>
              <Loader label="Loading woven collection..." />
            </div>
          ) : sarees.length === 0 ? (
            <GlassPanel style={{ padding: '3rem 2rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <h3 style={{ fontSize: 'var(--text-xl)' }}>No sarees match this exact pairing</h3>
              <p style={{ marginTop: '0.6rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                Try clearing a filter—or design your exact fabric, colour, and border in the 2D Customizer.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                <Button variant="outline" size="md" onClick={resetAll}>
                  Clear Filters
                </Button>
                <Button to="/customizer" variant="wine" size="md">
                  Open 2D Customizer
                </Button>
              </div>
            </GlassPanel>
          ) : (
            <div className="collection-grid-main">
              {sarees.map((saree, idx) => (
                <SareeCard key={saree.slug} saree={saree} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Responsive Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div role="dialog" aria-modal="true" aria-label="Collection Filters">
          <div className="drawer-backdrop" onClick={() => setMobileFiltersOpen(false)} />
          <aside className="drawer-panel" style={{ overflowY: 'auto' }}>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: '0.9rem',
                  borderBottom: '1px solid var(--border-hairline)',
                  marginBottom: '1rem',
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
                  Filter Archive
                </span>
                <button
                  type="button"
                  className="mobile-menu-btn"
                  style={{ display: 'inline-flex' }}
                  aria-label="Close filters"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                <FilterGroups />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1.25rem' }}>
              <Button variant="outline" size="md" onClick={resetAll} style={{ flex: 1 }}>
                Reset
              </Button>
              <Button variant="wine" size="md" onClick={() => setMobileFiltersOpen(false)} style={{ flex: 1 }}>
                Show ({sarees.length})
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
