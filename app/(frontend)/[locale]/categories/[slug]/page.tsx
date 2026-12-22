import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {setRequestLocale, getTranslations} from 'next-intl/server';
import {localeAlternates} from '@/lib/seo';
import {routing} from '@/i18n/routing';
import {CategoryView} from '@/components/sections/catalogue/category-view';
import {getCategoryBySlug, getCategorySlugs} from '@/lib/catalogue';

// Only the default locale is prebuilt; the other 16 render on first visit and are
// then cached (ISR). Prebuilding every locale made ~8,200 pages per deployment.
// This also covers slugs missing from generateStaticParams (JSON fallback data).
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getCategorySlugs();
  return slugs.map((slug) => ({locale: routing.defaultLocale, slug}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string; slug: string}>;
}): Promise<Metadata> {
  const {locale, slug} = await params;
  const t = await getTranslations({locale, namespace: 'Catalogue'});
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  const count = category.products.length;
  const productWord = count === 1 ? t('product') : t('products');
  return {
    // Keyword-led, not count-led: buyers search "<category> exporter india",
    // never "<category> | 79 products". The count still shows on the page.
    title: t('category.metaTitle', {title: category.title}),
    description: t('category.metaDescription', {title: category.title, count, products: productWord}),
    alternates: localeAlternates(locale, `/categories/${slug}`)
  };
}

export default async function CategoryPage({
  params
}: {
  params: Promise<{locale: string; slug: string}>;
}) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  return <CategoryView category={category} />;
}
