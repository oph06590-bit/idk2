// Reference directory only. Add verified, song-specific URLs after checking them.
export function getSourceRegistry() {
  return [
    {
      name: "BBFC",
      purpose: "UK film and music-video classification information",
      url: "https://www.bbfc.co.uk/"
    },
    {
      name: "Spotify",
      purpose: "Track metadata and explicit-content labels where displayed",
      url: "https://support.spotify.com/"
    },
    {
      name: "Apple Music",
      purpose: "Track metadata and explicit-content labels where displayed",
      url: "https://support.apple.com/"
    },
    {
      name: "YouTube",
      purpose: "Music-video listing and platform information",
      url: "https://support.google.com/youtube/"
    }
  ];
}
