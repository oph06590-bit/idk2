// LYRIC-RATE is a cautious screening aid, not a certified classification system.
// It never fetches, reproduces, or stores song lyrics.
const categories = [
  {
    id: "strong_language",
    label: "Strong language",
    terms: ["fuck", "fucking", "shit", "bitch", "bastard", "damn", "asshole"],
    severity: "moderate"
  },
  {
    id: "substance_reference",
    label: "Alcohol or drug references",
    terms: ["vodka", "whiskey", "cocaine", "heroin", "marijuana", "weed", "drunk"],
    severity: "context_dependent"
  },
  {
    id: "violence",
    label: "Violence references",
    terms: ["kill", "murder", "blood", "gun", "shoot", "weapon", "stab"],
    severity: "context_dependent"
  },
  {
    id: "sexual_reference",
    label: "Sexual references",
    terms: ["sex", "sexy", "naked", "bedroom"],
    severity: "context_dependent"
  }
];

function countTerm(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const matches = text.match(new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}([^\\p{L}\\p{N}]|$)`, "giu"));
  return matches?.length || 0;
}

function analyzeProvidedLyrics(lyrics) {
  if (!lyrics) {
    return {
      status: "not_provided",
      findings: [],
      note: "No lyrics were supplied. No lyric-content assessment has been made."
    };
  }

  const normalized = lyrics.normalize("NFKC").toLocaleLowerCase();
  const findings = categories.map(category => {
    const matches = category.terms
      .map(term => ({ term, count: countTerm(normalized, term) }))
      .filter(item => item.count > 0);
    return matches.length ? {
      category: category.id,
      label: category.label,
      severity: category.severity,
      matchedTerms: matches.map(item => item.term),
      matchCount: matches.reduce((sum, item) => sum + item.count, 0)
    } : null;
  }).filter(Boolean);

  return {
    status: "screened_user_supplied_text",
    findings,
    note: "Keyword screening can miss meaning, slang, spelling variants, sarcasm, and translations. Human review is required."
  };
}

function estimateBand(findings, lyricsProvided) {
  if (!lyricsProvided) return "not_assessed";
  const strong = findings.find(f => f.category === "strong_language");
  const count = findings.reduce((n, f) => n + f.matchCount, 0);
  if (strong?.matchCount >= 3 || count >= 7) return "review_recommended";
  if (count > 0) return "content_review_recommended";
  return "no_flagged_keywords";
}

export function analyzeSong(input) {
  const lyricResult = analyzeProvidedLyrics(input.lyrics);
  const findings = lyricResult.findings || [];
  return {
    product: "LYRIC-RATE",
    version: "3.0.0",
    song: { title: input.song, artist: input.artist },
    language: input.language || "unspecified",
    result: {
      screeningStatus: estimateBand(findings, Boolean(input.lyrics)),
      contentScreen: lyricResult,
      officialAgeRating: {
        status: "not_verified",
        value: null,
        explanation: "An official age rating must be checked against the relevant classifier or platform listing. It cannot be inferred from keywords."
      },
      musicVideoRating: {
        status: input.includeVideoCheck ? "not_verified" : "not_requested",
        value: null
      }
    },
    limitations: [
      "This is not an official BBFC, record-label, streaming-platform, or government rating.",
      "Keyword screening is not a reliable substitute for understanding the full song in context.",
      "Only text supplied by the API caller is screened; the API does not retrieve or reproduce copyrighted lyrics.",
      "For other languages, provide a reliable translation for screening and have a fluent reviewer check nuance."
    ],
    checkedAt: new Date().toISOString()
  };
}
