import { useState } from 'react';
import { CREST_IMAGE_URL } from '../types/roster';

interface CrestAvatarProps {
  sizeClass?: string;
}

export function CrestAvatar({ sizeClass = 'w-11 h-11' }: CrestAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        aria-label="Brasão Hospital de Orange"
        className={`${sizeClass} rounded-full border border-light-outline-variant bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 select-none`}
      >
        <span className="font-headline font-semibold tracking-tight text-sm">HO</span>
      </div>
    );
  }

  return (
    <img
      src={CREST_IMAGE_URL}
      alt="Brasão Hospital de Orange"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-light-outline-variant shrink-0 bg-light-surface-container-low`}
    />
  );
}
