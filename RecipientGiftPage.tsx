import React, { useEffect, useState } from 'react';
import { Loader2, Gift } from 'lucide-react';
import type { GiftData } from '../types/gift';
import { FEATURED_GIFTS } from '../data/sampleGifts';
import { fetchPublishedGift } from '../services/giftStorage';
import { GiftOpeningExperience } from './GiftOpeningExperience';

interface RecipientGiftPageProps {
  giftId: string;
  reducedMotion: boolean;
  onGoHome: () => void;
  onRemix: (gift: GiftData) => void;
}

export const RecipientGiftPage: React.FC<RecipientGiftPageProps> = ({
  giftId,
  reducedMotion,
  onGoHome,
  onRemix,
}) => {
  const [gift, setGift] = useState<GiftData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const featured = FEATURED_GIFTS.find((f) => f.id === giftId);
    if (featured) {
      setGift(featured.gift);
      setLoading(false);
      return;
    }

    fetchPublishedGift(giftId)
      .then((data) => {
        if (active) {
          setGift(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'This gift link could not be found.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [giftId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf6f1] text-[#632638] p-6 text-center">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <p className="font-display text-2xl">Unwrapping your gift...</p>
      </div>
    );
  }

  if (error || !gift) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf6f1] text-[#2d1f23] p-6 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#f5e6e1] flex items-center justify-center text-[#632638]">
          <Gift className="w-7 h-7" />
        </div>
        <h1 className="font-display text-4xl">We couldn't find that gift</h1>
        <p className="text-sm text-[#2d1f23]/70 max-w-md">
          {error || 'This link may have expired or been typed incorrectly.'}
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="px-6 py-3 rounded-full bg-[#632638] text-[#faf6f1] text-sm font-medium hover:bg-[#4e1d2c] transition-colors"
        >
          Visit The Little Gift Atelier
        </button>
      </div>
    );
  }

  return (
    <GiftOpeningExperience
      gift={gift}
      reducedMotion={reducedMotion}
      onExit={onGoHome}
      onRemix={() => onRemix(gift)}
    />
  );
};
