import React, { useState } from 'react';
import { CharacterDef } from '../../shared/gameData';

interface CharacterAvatarProps {
  character: CharacterDef;
  className?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({ character, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (character.portraitUrl && !imgFailed) {
    return (
      <img
        src={character.portraitUrl}
        alt={character.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ objectPosition: character.portraitPos || '50% 25%' }}
        className={`object-cover ${character.id === 'ba_dong' ? 'scale-[1.18]' : ''} ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center font-serif-dossier font-extrabold tracking-wider text-[#f3ead0] select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 35% 30%, ${character.color}, #1e1a15 92%)`,
      }}
      aria-label={character.name}
    >
      <span className="text-[42%] leading-none">{character.initials}</span>
    </div>
  );
};
