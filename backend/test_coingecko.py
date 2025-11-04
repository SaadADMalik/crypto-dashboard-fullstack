import asyncio
from app.services.coingecko import coingecko_service

async def test_coingecko():
    print("Testing CoinGecko Service...")
    
    # Test 1: Get coins list
    print("\n1. Fetching coins list...")
    coins = await coingecko_service.get_coins_list(page=1, per_page=10)
    if coins:
        print(f"   Success: Fetched {len(coins)} coins")
        print(f"   First coin: {coins[0]['name']} ({coins[0]['symbol'].upper()})")
        if coins[0]['id'] == 'vanarchain':
            print("   Success: Vanry is first!")
    else:
        print("   Failed to fetch coins")
    
    # Test 2: Get Vanry details
    print("\n2. Fetching Vanry details...")
    vanry = await coingecko_service.get_coin_detail("vanar-chain")
    if vanry:
        price = vanry['current_price']
        print(f"   Success: Vanry price: ${price}")
    else:
        print("   Failed to fetch Vanry details")
    
    # Test 3: Get chart data
    print("\n3. Fetching chart data for Vanry...")
    chart = await coingecko_service.get_chart_data("vanar-chain", days=7)
    if chart:
        print(f"   Success: Fetched {len(chart)} data points")
    else:
        print("   Failed to fetch chart data")
    
    # Test 4: Search
    print("\n4. Searching for 'bitcoin'...")
    results = await coingecko_service.search_coins("bitcoin")
    if results:
        print(f"   Success: Found {len(results)} results")
    else:
        print("   Search failed")
    
    await coingecko_service.close()
    print("\nAll tests complete!")

if __name__ == "__main__":
    asyncio.run(test_coingecko())