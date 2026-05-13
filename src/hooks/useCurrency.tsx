import { useTranslation } from 'react-i18next';

export const useCurrency = () => {
  const { t } = useTranslation();

  const formatPrice = (price: number | string) => {
    const symbol = t('currency.symbol');
    const numPrice = typeof price === 'string' ? parseFloat(price.replace(/[^\d,.-]/g, '').replace(',', '.')) : price;
    
    return `${symbol} ${numPrice.toFixed(2).replace('.', ',')}`;
  };

  const getCurrencySymbol = () => t('currency.symbol');
  const getCurrencyCode = () => t('currency.code');

  return {
    formatPrice,
    getCurrencySymbol,
    getCurrencyCode,
  };
};
