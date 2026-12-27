import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Share2,
  Send,
  X,
  MessageCircle,
  Instagram,
  Lock,
  Trash2,
} from 'lucide-react';
import type { PublishedGiftMeta } from '../types/gift';

interface ShareDialogProps {
  meta: PublishedGiftMeta;
  giftTitle: string;
  recipientName?: string;
  onClose: () => void;
  onOpenGift: (id: string) => void;
  onDeleteGift?: () => Promise<void>;
}

export const ShareDialog: React.FC<ShareDialogProps> = ({
  meta,
  giftTitle,
  recipientName,
  onClose,
  onOpenGift,
  onDeleteGift,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedEdit, setCopiedEdit] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL(meta.url, {
      width: 320,
      margin: 2,
      color: { dark: '#3d1b28', light: '#faf6f1' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [meta.url]);

  const shareText = recipientName
    ? `I made a little digital gift for you, ${recipientName}: "${giftTitle}"`
    : `I made a little digital gift for you: "${giftTitle}"`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(meta.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const copyEditLink = async () => {
    if (!meta.editUrl) return;
    try {
      await navigator.clipboard.writeText(meta.editUrl);
      setCopiedEdit(true);
      window.setTimeout(() => setCopiedEdit(false), 2400);
    } catch {
      // ignore
    }
  };

  const copyInstagramCaption = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\nOpen it here: ${meta.url}`);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 2400);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: giftTitle, text: shareText, url: meta.url });
      } catch {
        // user cancelled
      }
    } else {
      await copyLink();
    }
  };

  const downloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `gift-${meta.id}-qr.png`;
    a.click();
  };

  const handleDelete = async () => {
    if (!onDeleteGift) return;
    setDeleting(true);
    try {
      await onDeleteGift();
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${meta.url}`)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(meta.url)}&text=${encodeURIComponent(shareText)}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#faf6f1] border border-[#632638]/18 rounded-2xl shadow-2xl overflow-hidden text-[#2d1f23] my-6"
      >
        <div className="flex items-start justify-between p-6 border-b border-[#632638]/10 bg-[#f6ece3]">
          <div>
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#632638]/75">
              Ready to Deliver
            </p>
            <h3 className="font-display text-3xl font-semibold mt-0.5">{giftTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#632638]/10 text-[#632638]"
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Public Recipient Link */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#632638]">Public Recipient Link</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={meta.url}
                className="flex-1 px-3.5 py-2.5 text-xs rounded-lg border border-[#632638]/20 bg-white outline-none text-[#2d1f23]"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#632638] text-white text-xs font-medium hover:bg-[#4e1d2c] transition-colors whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-[11px] text-[#2d1f23]/60">
              Share this link with your recipient. No account is required to open it.
            </p>
          </div>

          {/* Private Creator Edit Link */}
          {meta.editUrl && (
            <div className="space-y-1.5 p-3.5 rounded-xl bg-[#f3e8da]/75 border border-[#c59b4e]/35">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5a2434]">
                <Lock className="w-3.5 h-3.5 text-[#a87c32]" />
                <span>Private Edit Link (Keep Secret)</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={meta.editUrl}
                  className="flex-1 px-3 py-2 text-[11px] rounded-lg border border-[#c59b4e]/35 bg-white outline-none text-[#2d1f23]"
                />
                <button
                  type="button"
                  onClick={copyEditLink}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#a87c32] text-white text-[11px] font-medium hover:bg-[#8d6728] transition-colors whitespace-nowrap"
                >
                  {copiedEdit ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedEdit ? 'Saved' : 'Copy'}
                </button>
              </div>
              <p className="text-[11px] text-[#2d1f23]/70 leading-snug">
                Bookmark or save this private link to update or remove your gift later. It is shown only to you and is never sent to recipients.
              </p>
            </div>
          )}

          {/* QR Code & Social Links */}
          <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-5 items-center pt-1">
            <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border border-[#632638]/12">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Gift link QR code" className="w-28 h-28 rounded" />
              ) : (
                <div className="w-28 h-28 bg-[#f4ece3] rounded" />
              )}
              <button
                type="button"
                onClick={downloadQr}
                className="inline-flex items-center gap-1 text-[11px] text-[#632638] hover:underline"
              >
                <Download className="w-3 h-3" /> Save QR Code
              </button>
            </div>

            <div className="space-y-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#2f6f4e] text-white text-xs font-medium hover:bg-[#25593e] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Share on WhatsApp
              </a>
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#2c6e91] text-white text-xs font-medium hover:bg-[#235773] transition-colors"
              >
                <Send className="w-4 h-4" />
                Share on Telegram
              </a>
              <button
                type="button"
                onClick={copyInstagramCaption}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-[#632638]/20 bg-white text-[#632638] text-xs font-medium hover:bg-[#f6ece3] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                {copiedCaption ? 'Instagram caption copied' : 'Copy Story Caption for Instagram'}
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-[#632638]/20 bg-white text-[#2d1f23] text-xs font-medium hover:bg-[#f6ece3] transition-colors"
              >
                <Share2 className="w-4 h-4" />
                More Share Options
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#632638]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-[#632638]/75 hover:text-[#632638]"
              >
                Keep editing
              </button>
              {onDeleteGift && (
                !confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                  >
                    <Trash2 className="w-3 h-3" /> Delete gift
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDelete}
                      className="px-2.5 py-1 rounded bg-rose-700 text-white"
                    >
                      {deleting ? 'Deleting...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-[#2d1f23]/70"
                    >
                      Cancel
                    </button>
                  </span>
                )
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGift(meta.id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2d1f23] text-[#faf6f1] text-xs font-medium hover:bg-[#462f35] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Gift Experience
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
