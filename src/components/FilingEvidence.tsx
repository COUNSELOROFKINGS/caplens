export function FilingVerification({ verified }: { verified: boolean }) {
  return (
    <span className={`filing-analysis-chip${verified ? '' : ' is-unverified'}`}>
      {verified ? 'Verified figures available' : 'Not yet verified'}
    </span>
  );
}

export function FilingSourcePage({ label, url }: { label: string; url: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" aria-label={`Source PDF page for ${label}`}>
      PDF page {url.split('#page=')[1]}
    </a>
  );
}
