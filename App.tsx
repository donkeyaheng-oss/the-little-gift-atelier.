/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import type { GiftData, OccasionId, PublishedGiftMeta } from './types/gift';
import { createStarterGift } from './data/sampleGifts';
import {
  buildGiftPublicUrl,
  buildPrivateEditUrl,
  fetchGiftForEditing,
  loadDraftLocally,
} from './services/giftStorage';
import { HomePage } from './components/HomePage';
import { GiftCreationWizard } from './components/GiftCreationWizard';
import { RecipientGiftPage } from './components/RecipientGiftPage';
import { GiftOpeningExperience } from './components/GiftOpeningExperience';

type AppRoute =
  | { view: 'home' }
  | { view: 'create' }
  | { view: 'gift'; id: string }
  | { view: 'featured-preview'; gift: GiftData };

function parseLocation(): AppRoute {
  const path = window.location.pathname;
  if (path.startsWith('/gift/')) {
    const id = decodeURIComponent(path.slice('/gift/'.length).split('/')[0] || '');
    if (id) return { view: 'gift', id };
  }
  if (path === '/create' || path.startsWith('/create/')) {
    return { view: 'create' };
  }
  return { view: 'home' };
}

function readAndClearEditFragment(): { id: string; editToken: string } | null {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#edit=')) return null;
  const raw = hash.slice('#edit='.length);
  const dot = raw.indexOf('.');
  if (dot <= 0) return null;
  const id = decodeURIComponent(raw.slice(0, dot));
  const editToken = decodeURIComponent(raw.slice(dot + 1));
  // Immediately clear the secret edit fragment from the address bar and history
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  if (!/^[A-Za-z0-9_-]{12,32}$/.test(id) || !/^[A-Za-z0-9_-]{32,128}$/.test(editToken)) {
    return null;
  }
  return { id, editToken };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocation());
  const [draft, setDraft] = useState<GiftData>(() => createStarterGift('valentine'));
  const [activeEditMeta, setActiveEditMeta] = useState<PublishedGiftMeta | null>(null);
  const [editLoadError, setEditLoadError] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  // Restore draft OR securely load a creator's published gift via #edit=<id>.<token>
  useEffect(() => {
    const editCreds = readAndClearEditFragment();
    if (editCreds) {
      void fetchGiftForEditing(editCreds.id, editCreds.editToken)
        .then((gift) => {
          setDraft(gift);
          setActiveEditMeta({
            id: editCreds.id,
            editToken: editCreds.editToken,
            url: buildGiftPublicUrl(editCreds.id),
            editUrl: buildPrivateEditUrl(editCreds.id, editCreds.editToken),
            createdAt: gift.createdAt || new Date().toISOString(),
            updatedAt: gift.updatedAt,
          });
          setRoute({ view: 'create' });
        })
        .catch((err) => {
          setEditLoadError(err instanceof Error ? err.message : 'Unable to unlock that gift for editing.');
          setRoute({ view: 'create' });
        });
      return;
    }

    void loadDraftLocally().then((saved) => {
      if (saved && saved.bouquet && saved.letter) {
        setDraft(saved);
      }
    });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
  }, [reducedMotion]);

  const navigate = (path: string, nextRoute: AppRoute) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleStartCreate = (occasion?: OccasionId) => {
    setActiveEditMeta(null);
    setEditLoadError(null);
    if (occasion && occasion !== draft.occasion) {
      setDraft(createStarterGift(occasion));
    }
    navigate('/create', { view: 'create' });
  };

  const handleRemixGift = (gift: GiftData) => {
    setActiveEditMeta(null);
    setEditLoadError(null);
    setDraft({
      ...JSON.parse(JSON.stringify(gift)),
      id: undefined,
      title: `${gift.title} (My Version)`,
    });
    navigate('/create', { view: 'create' });
  };

  if (route.view === 'gift') {
    return (
      <RecipientGiftPage
        giftId={route.id}
        reducedMotion={reducedMotion}
        onGoHome={() => navigate('/', { view: 'home' })}
        onRemix={handleRemixGift}
      />
    );
  }

  if (route.view === 'featured-preview') {
    return (
      <GiftOpeningExperience
        gift={route.gift}
        isPreview
        reducedMotion={reducedMotion}
        onExit={() => navigate('/', { view: 'home' })}
        onRemix={() => handleRemixGift(route.gift)}
      />
    );
  }

  if (route.view === 'create') {
    return (
      <>
        {editLoadError && (
          <div className="bg-rose-50 border-b border-rose-200 text-rose-800 text-xs px-4 py-2 text-center">
            {editLoadError}
          </div>
        )}
        <GiftCreationWizard
          gift={draft}
          onChange={setDraft}
          initialPublishedMeta={activeEditMeta}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((m) => !m)}
          onGoHome={() => navigate('/', { view: 'home' })}
          onOpenGiftRoute={(id) => navigate(`/gift/${id}`, { view: 'gift', id })}
        />
      </>
    );
  }

  return (
    <HomePage
      reducedMotion={reducedMotion}
      onToggleReducedMotion={() => setReducedMotion((m) => !m)}
      onStartCreate={handleStartCreate}
      onOpenFeatured={(gift) =>
        navigate(`/gift/${gift.id || 'preview'}`, { view: 'featured-preview', gift })
      }
      onRemixFeatured={handleRemixGift}
    />
  );
}
