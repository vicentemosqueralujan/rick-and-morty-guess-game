import React from 'react';

export default function Characters({ characters = [] }) {
  return (
    <div className="container-characters">
      {/* Loop through all characters */}
      {characters.map((character, index) => (
        <div className="character-container" key={index}>
          {/* Character image */}
          <div>
            <img src={character.image} alt={character.name} />
          </div>

          {/* Character details */}
          <div>
            {/* Name */}
            <h3>{character.name}</h3>

            {/* Status (Alive or Dead) */}
            <h6>
              <span className="badge">
                <span
                  className={`dot ${
                    character.status === 'Alive' ? 'alive' : 'dead'
                  }`}
                />
                {character.status || 'Unknown'}
              </span>
            </h6>

            {/* Number of episodes */}
            <p>
              <span className="text-grey">Episodes: </span>
              <span>{character.episode?.length ?? 0}</span>
            </p>

            {/* Species */}
            <p>
              <span className="text-grey">Species: </span>
              <span>{character.species}</span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
