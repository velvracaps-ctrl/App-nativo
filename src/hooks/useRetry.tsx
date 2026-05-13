import { useState, useCallback } from 'react';

interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  onRetry?: (attempt: number) => void;
}

export const useRetry = () => {
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = useCallback(async <T,>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> => {
    const { maxAttempts = 3, delay = 1000, onRetry } = options;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        setIsRetrying(attempt > 1);
        const result = await fn();
        setIsRetrying(false);
        return result;
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < maxAttempts) {
          onRetry?.(attempt);
          await new Promise(resolve => setTimeout(resolve, delay * attempt));
        }
      }
    }

    setIsRetrying(false);
    throw lastError;
  }, []);

  return { retry, isRetrying };
};
