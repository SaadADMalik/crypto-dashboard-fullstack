'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { coinsApi } from '@/lib/api';
import { CoinDetail, ChartDataPoint } from '@/types';
import { Loading } from '@/components/Loading';
import { Error } from '@/components/Error';
import { formatCurrency, formatPercentage } from '@/lib/utils';
import { TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function CoinDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // Unwrap async params
  const { id } = use(params);

  // Fetch coin details
  const { data: coin, isLoading: coinLoading, error: coinError } = useQuery({
    queryKey: ['coin', id],
    queryFn: async () => {
      const response = await coinsApi.getById(id);
      return response.data as CoinDetail;
    },
  });

  // Fetch chart data
  const { data: chartData, isLoading: chartLoading } = useQuery({
    queryKey: ['chart', id],
    queryFn: async () => {
      const response = await coinsApi.getChart(id, 7);
      return response.data as ChartDataPoint[];
    },
  });

  if (coinLoading) return <Loading />;
  if (coinError) return <Error message="Failed to load coin details" />;
  if (!coin) return <Error message="Coin not found" />;

  const isPositive = coin.price_change_percentage_24h >= 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Link
        href="/coins"
        className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Markets</span>
      </Link>

      {/* Coin Header */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Image
              src={coin.image}
              alt={coin.name}
              width={64}
              height={64}
              className="rounded-full"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {coin.name}
              </h1>
              <p className="text-lg text-gray-500 dark:text-gray-400 uppercase">
                {coin.symbol}
              </p>
            </div>
          </div>
          {coin.market_cap_rank && (
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium">
              Rank #{coin.market_cap_rank}
            </span>
          )}
        </div>

        {/* Price */}
        <div className="mb-4">
          <div className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
            {formatCurrency(coin.current_price)}
          </div>
          <div
            className={`flex items-center space-x-2 text-xl font-medium ${
              isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {isPositive ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
            <span>{formatPercentage(coin.price_change_percentage_24h)}</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">(24h)</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Market Cap</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {formatCurrency(coin.market_cap)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Volume (24h)</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {formatCurrency(coin.total_volume)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">24h High</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {formatCurrency(coin.high_24h)}
            </div>
          </div>
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">24h Low</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {formatCurrency(coin.low_24h)}
            </div>
          </div>
        </div>
      </div>

      {/* Price Chart */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Price Chart (7 Days)
        </h2>
        {chartLoading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="text-gray-500 dark:text-gray-400">Loading chart...</div>
          </div>
        ) : chartData && chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <XAxis
                dataKey="timestamp"
                tickFormatter={(timestamp) => new Date(timestamp).toLocaleDateString()}
                stroke="#9ca3af"
              />
              <YAxis
                tickFormatter={(value) => `$${value.toFixed(2)}`}
                stroke="#9ca3af"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17, 24, 39, 0.95)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                }}
                labelFormatter={(timestamp) => new Date(timestamp).toLocaleString()}
                formatter={(value: number) => [formatCurrency(value), 'Price']}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke={isPositive ? '#10b981' : '#ef4444'}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-96 flex items-center justify-center">
            <div className="text-gray-500 dark:text-gray-400">No chart data available</div>
          </div>
        )}
      </div>
    </div>
  );
}