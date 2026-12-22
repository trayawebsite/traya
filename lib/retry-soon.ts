import {unstable_cache} from 'next/cache';

// Call when a CMS read failed and fallback data is about to be rendered.
// A page's cache lifetime is the shortest of everything it reads, so touching
// this short-lived entry makes the fallback page refresh in 5 minutes rather
// than sit in the cache for the normal 7 days (see sanity/lib/fetch.ts).
export const retrySoon = unstable_cache(async () => true, ['cms-fallback-retry'], {
  revalidate: 300
});
