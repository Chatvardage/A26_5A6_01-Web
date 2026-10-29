export const isDemoMode = (): boolean =>
  import.meta.env.DEV &&
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).has('demo');
