import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  type?: string;
  path?: string;
}

export const SEO = ({ 
  title, 
  description,
  keywords,
  image = '/placeholder.svg',
  type = 'website',
  path = ''
}: SEOProps) => {
  const { t } = useTranslation();
  
  const siteUrl = window.location.origin;
  const fullUrl = `${siteUrl}${path}`;
  
  const siteTitle = title ? `${title} | ${t('app.name')}` : `${t('app.name')} - ${t('app.tagline')}`;
  const siteDescription = description || t('app.tagline');
  const imageUrl = image.startsWith('http') ? image : `${siteUrl}${image}`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t('app.name'),
    description: siteDescription,
    url: siteUrl,
    applicationCategory: 'SportsApplication',
    offers: {
      '@type': 'Offer',
      category: 'subscription',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '1250',
    },
  };

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{siteTitle}</title>
      <meta name="description" content={siteDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={fullUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={siteDescription} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:site_name" content={t('app.name')} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={siteTitle} />
      <meta name="twitter:description" content={siteDescription} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>

      {/* Additional SEO */}
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
      <meta name="language" content="pt-BR" />
    </Helmet>
  );
};
