'use client';

import { useQuery } from '@tanstack/react-query';
import { coinsApi } from '@/lib/api';
import { Coin } from '@/types';
import { CoinCard } from '@/components/CoinCard';
import { SearchBar } from '@/components/SearchBar';
import { Loading } from '@/components/Loading';
import { Error } from '@/components/Error';
import { useStore } from '@/store/useStore';
import { useMemo } from 'react';

export default function CoinsPage() {
  const searchQuery = useStore((state) => state.searchQuery);

  const { data: coins, isLoading, error } = useQuery({
    queryKey: ['coins'],
    queryFn: async () => {
      const response = await coinsApi.getAll(1, 50);
      return response.data as Coin[];
    },
  });

  // Filter coins based on search
  const filteredCoins = useMemo(() => {
    if (!coins) return [];
    if (!searchQuery) return coins;

    const query = searchQuery.toLowerCase();
    return coins.filter(
      (coin) =>
        coin.name.toLowerCase().includes(query) ||
        coin.symbol.toLowerCase().includes(query)
    );
  }, [coins, searchQuery]);

  // Separate Vanar Chain (featured)
  const vanryIndex = filteredCoins.findIndex((coin) => coin.id === 'vanar-chain');
  const vanryCoin = vanryIndex >= 0 ? filteredCoins[vanryIndex] : null;
  const otherCoins = filteredCoins.filter((coin) => coin.id !== 'vanar-chain');

  if (isLoading) return <Loading />;
  if (error) return <Error message="Failed to load cryptocurrencies" />;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Cryptocurrency Markets
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Real-time prices and market data
        </p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <SearchBar />
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        Showing {filteredCoins.length} {filteredCoins.length === 1 ? 'cryptocurrency' : 'cryptocurrencies'}
      </div>

      {/* Featured Coin - Vanar Chain */}
      {vanryCoin && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
            <span>⭐ Featured</span>
          </h2>
          <div className="max-w-md">
            <CoinCard coin={vanryCoin} isFeatured />
          </div>
        </div>
      )}

      {/* All Coins Grid */}
      {otherCoins.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {otherCoins.map((coin) => (
            <CoinCard key={coin.id} coin={coin} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No cryptocurrencies found matching "{searchQuery}"
          </p>
        </div>
      )}
    </div>
  );
}