import { memo, useState } from 'react';
import type { PeerProfile } from '../../../domain/types/language';

interface PeerAvatarProps {
  peer: Pick<PeerProfile, 'uid' | 'displayName' | 'avatarUrl' | 'initials'>;
  sizeClass?: string;
}

export const PeerAvatar = memo(function PeerAvatar({
  peer,
  sizeClass = 'h-12 w-12',
}: PeerAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (peer.avatarUrl && !imgFailed) {
    return (
      <img
        src={peer.avatarUrl}
        alt={peer.displayName}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full border border-[#E7E5E0] object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} flex items-center justify-center rounded-full border border-[#E7E5E0] bg-[#FAF9F6] font-serif text-sm font-semibold text-[#0F766E] shrink-0`}
    >
      {peer.initials}
    </div>
  );
});
