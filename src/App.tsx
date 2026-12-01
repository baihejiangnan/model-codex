import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CardGalleryView } from './components/CardGalleryView';
import { CompoundBench } from './components/CompoundBench';
import { EcosystemAtlasView } from './components/EcosystemAtlasView';
import { LeaderboardView } from './components/LeaderboardView';
import { PeriodicTableView } from './components/PeriodicTableView';
import { SpecimenInspector, type InspectorTarget } from './components/SpecimenInspector';
import { SubscriptionView } from './components/SubscriptionView';
import { TopBar } from './components/TopBar';
import { WinterAtmosphere, type VeilPreset } from './components/WinterAtmosphere';
import { MobileBottomNav } from './components/mobile/MobileBottomNav';
import { MobileCardGalleryView } from './components/mobile/MobileCardGalleryView';
import { MobileCompoundSheet } from './components/mobile/MobileCompoundSheet';
import { MobileEcosystemView } from './components/mobile/MobileEcosystemView';
import { MobileHeader } from './components/mobile/MobileHeader';
import { MobileInspectorSheet } from './components/mobile/MobileInspectorSheet';
import { MobileLeaderboardView } from './components/mobile/MobileLeaderboardView';
import { MobilePeriodicView } from './components/mobile/MobilePeriodicView';
import { MobileSubscriptionView } from './components/mobile/MobileSubscriptionView';
import { COMPOUND_UNIT_BY_ID } from './data/ecosystemModels';
import { useIsMobile } from './hooks/useIsMobile';
import type { AtlasModel, HeatmapLens, ViewMode } from './types/periodic';
import { buildCompoundFormula } from './utils/compoundFormula';

const VEIL_ORDER: VeilPreset[] = ['mist', 'clear', 'frost'];
const VEIL_TOAST: Record<VeilPreset, string> = {
  clear: '光幕模式：清透（冬日主视觉全显）',
  mist: '光幕模式：雪雾（琉璃平衡质感）',
  frost: '光幕模式：霜白（专注高对比阅读）',
};

export default function App() {
  const isMobile = useIsMobile();
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<ViewMode>('gemini');
  const [lens, setLens] = useState<HeatmapLens>('default');
  const [veil, setVeil] = useState<VeilPreset>('mist');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectorTarget, setInspectorTarget] = useState<InspectorTarget>(null);

  const [constellationActive, setConstellationActive] = useState(false);
  const [constellationCycle, setConstellationCycle] = useState(0);

  const [compoundUnitIds, setCompoundUnitIds] = useState<string[]>([
    'gemini-c',
    'gemini-h',
    'gemini-h',
  ]);
  const [benchExpanded, setBenchExpanded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleToggleConstellation = useCallback(() => {
    setConstellationActive((prev) => {
      const next = !prev;
      if (next) setConstellationCycle((c) => c + 1);
      return next;
    });
  }, []);

  const handleCycleVeil = useCallback(() => {
    setVeil((prev) => {
      const next = VEIL_ORDER[(VEIL_ORDER.indexOf(prev) + 1) % VEIL_ORDER.length];
      showToast(VEIL_TOAST[next]);
      return next;
    });
  }, [showToast]);

  // Global keyboard shortcuts (Desktop): G (constellation pulse), V (cycle winter snow veil)
  useEffect(() => {
    if (isMobile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'g' || e.key === 'G') {
        if (mode !== 'gemini') setMode('gemini');
        handleToggleConstellation();
      } else if (e.key === 'v' || e.key === 'V') {
        handleCycleVeil();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobile, mode, handleToggleConstellation, handleCycleVeil]);

  const handleModeChange = (nextMode: ViewMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode === 'atlas' && lens === 'mass') {
      setLens('default');
    }
    setInspectorTarget(null);
    if (isMobile) {
      setBenchExpanded(false);
    }
  };

  const handleSelectElement = (num: number) => {
    setBenchExpanded(false);
    setInspectorTarget({ kind: 'element', elementNumber: num });
  };

  const handleSelectAtlasModel = (model: AtlasModel) => {
    setBenchExpanded(false);
    setInspectorTarget({ kind: 'atlas', model });
  };

  const handleJumpToElement = (num: number) => {
    setMode('gemini');
    setInspectorTarget({ kind: 'element', elementNumber: num });
  };

  const handleAddCompoundUnit = (unitId: string) => {
    const unit = COMPOUND_UNIT_BY_ID[unitId];
    if (!unit) return;
    setCompoundUnitIds((prev) => {
      if (prev.length >= 4) {
        showToast('合成台最多装填 4 个单元，请先移除一个');
        return prev;
      }
      showToast(`已将 ${unit.symbol} (${unit.name}) 加入分子合成台`);
      return [...prev, unitId];
    });
  };

  const handleToggleBench = () => {
    setBenchExpanded((prev) => {
      const next = !prev;
      if (next) setInspectorTarget(null);
      return next;
    });
  };

  const compoundFormula = useMemo(() => {
    const units = compoundUnitIds.map((id) => COMPOUND_UNIT_BY_ID[id]).filter(Boolean);
    return buildCompoundFormula(units);
  }, [compoundUnitIds]);

  const selectedElementNumber =
    inspectorTarget?.kind === 'element' ? inspectorTarget.elementNumber : null;
  const selectedAtlasId =
    inspectorTarget?.kind === 'atlas' ? inspectorTarget.model.id : null;

  return (
    <div className="relative min-h-[100dvh] text-[#132238] flex flex-col overflow-x-clip">
      {/* Sunlit Winter Anime Atmosphere Backdrop */}
      <WinterAtmosphere veil={veil} />

      {/* Strictly Separated Mobile Native-App Shell vs Desktop Workstation Shell */}
      {isMobile ? (
        <div className="relative z-10 min-h-[100dvh] flex flex-col">
          <MobileHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            veil={veil}
            onCycleVeil={handleCycleVeil}
            compoundFormula={compoundFormula}
            compoundCount={compoundUnitIds.length}
            onOpenBench={() => {
              setInspectorTarget(null);
              setBenchExpanded(true);
            }}
          />

          <main className="flex-1">
            <AnimatePresence
              mode="wait"
              initial={false}
              onExitComplete={() => {
                if (window.scrollY > 0) {
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }
              }}
            >
              <motion.div
                key={`mobile-${mode}`}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              >
                {mode === 'gemini' ? (
                  <MobilePeriodicView
                    lens={lens}
                    onLensChange={setLens}
                    searchQuery={searchQuery}
                    selectedElementNumber={selectedElementNumber}
                    onSelectElement={handleSelectElement}
                    onAddCompoundUnit={handleAddCompoundUnit}
                    onOpenCardDeck={() => handleModeChange('cards')}
                  />
                ) : mode === 'cards' ? (
                  <MobileCardGalleryView
                    searchQuery={searchQuery}
                    selectedElementNumber={selectedElementNumber}
                    selectedAtlasId={selectedAtlasId}
                    onSelectElement={handleSelectElement}
                    onSelectAtlasModel={handleSelectAtlasModel}
                    onAddCompoundUnit={handleAddCompoundUnit}
                  />
                ) : mode === 'leaderboard' ? (
                  <MobileLeaderboardView
                    searchQuery={searchQuery}
                    onSelectElement={handleSelectElement}
                    onSelectAtlasModel={handleSelectAtlasModel}
                  />
                ) : mode === 'pricing' ? (
                  <MobileSubscriptionView searchQuery={searchQuery} />
                ) : (
                  <MobileEcosystemView
                    lens={lens}
                    onLensChange={setLens}
                    searchQuery={searchQuery}
                    selectedModelId={selectedAtlasId}
                    onSelectModel={handleSelectAtlasModel}
                    onAddCompoundUnit={handleAddCompoundUnit}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <MobileBottomNav mode={mode} onModeChange={handleModeChange} />

          <MobileInspectorSheet
            target={inspectorTarget}
            onClose={() => setInspectorTarget(null)}
            onNavigateElement={(nextNum) =>
              setInspectorTarget({ kind: 'element', elementNumber: nextNum })
            }
            onJumpToElement={handleJumpToElement}
            onAddCompoundUnit={handleAddCompoundUnit}
          />

          <MobileCompoundSheet
            open={benchExpanded}
            onClose={() => setBenchExpanded(false)}
            unitIds={compoundUnitIds}
            onAddUnit={handleAddCompoundUnit}
            onRemoveAt={(idx) =>
              setCompoundUnitIds((prev) => prev.filter((_, i) => i !== idx))
            }
            onClear={() => setCompoundUnitIds([])}
            onApplyPreset={(ids) => {
              setCompoundUnitIds(ids);
              showToast('已载入多模型编排配方');
            }}
          />
        </div>
      ) : (
        /* Unchanged Desktop Workstation Layout (>= 768px) */
        <div className="relative z-10 min-h-[100dvh] flex flex-col">
          <TopBar
            mode={mode}
            onModeChange={handleModeChange}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            veil={veil}
            onCycleVeil={handleCycleVeil}
          />

          <main className="flex-1">
            <AnimatePresence
              mode="wait"
              initial={false}
              onExitComplete={() => {
                if (window.scrollY > 0) {
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }
              }}
            >
              <motion.div
                key={`desktop-${mode}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
              >
                {mode === 'gemini' ? (
                  <PeriodicTableView
                    lens={lens}
                    onLensChange={setLens}
                    searchQuery={searchQuery}
                    selectedElementNumber={selectedElementNumber}
                    onSelectElement={handleSelectElement}
                    onAddCompoundUnit={handleAddCompoundUnit}
                    onOpenCardDeck={() => handleModeChange('cards')}
                    constellationActive={constellationActive}
                    onToggleConstellation={handleToggleConstellation}
                    constellationCycle={constellationCycle}
                  />
                ) : mode === 'cards' ? (
                  <CardGalleryView
                    searchQuery={searchQuery}
                    selectedElementNumber={selectedElementNumber}
                    selectedAtlasId={selectedAtlasId}
                    onSelectElement={handleSelectElement}
                    onSelectAtlasModel={handleSelectAtlasModel}
                    onAddCompoundUnit={handleAddCompoundUnit}
                  />
                ) : mode === 'leaderboard' ? (
                  <LeaderboardView
                    searchQuery={searchQuery}
                    onSelectElement={handleSelectElement}
                    onSelectAtlasModel={handleSelectAtlasModel}
                  />
                ) : mode === 'pricing' ? (
                  <SubscriptionView searchQuery={searchQuery} />
                ) : (
                  <EcosystemAtlasView
                    lens={lens}
                    onLensChange={setLens}
                    searchQuery={searchQuery}
                    selectedModelId={selectedAtlasId}
                    onSelectModel={handleSelectAtlasModel}
                    onAddCompoundUnit={handleAddCompoundUnit}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <SpecimenInspector
            target={inspectorTarget}
            onClose={() => setInspectorTarget(null)}
            onNavigateElement={(nextNum) =>
              setInspectorTarget({ kind: 'element', elementNumber: nextNum })
            }
            onJumpToElement={handleJumpToElement}
            onAddCompoundUnit={handleAddCompoundUnit}
          />

          <CompoundBench
            unitIds={compoundUnitIds}
            expanded={benchExpanded}
            onToggleExpanded={handleToggleBench}
            onAddUnit={handleAddCompoundUnit}
            onRemoveAt={(idx) =>
              setCompoundUnitIds((prev) => prev.filter((_, i) => i !== idx))
            }
            onClear={() => setCompoundUnitIds([])}
            onApplyPreset={(ids) => {
              setCompoundUnitIds(ids);
              showToast('已载入多模型编排配方');
            }}
          />
        </div>
      )}

      {/* Transient Tactile Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            role="status"
            className="fixed top-[62px] md:top-16 left-1/2 -translate-x-1/2 z-[60] max-w-[90vw] truncate px-3.5 py-2 rounded-[8px] bg-[#132238]/92 backdrop-blur-md text-white text-[12px] font-semibold shadow-[0_8px_24px_rgba(19,34,56,0.22)] pointer-events-none"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
