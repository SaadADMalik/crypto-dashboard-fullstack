import asyncio
from app.services.coingecko import coingecko_service

async def find_vanry():
    results = await coingecko_service.search_coins("vanry")
    print(f"Found {len(results)} results for 'vanry':\n")
    for i, coin in enumerate(results[:5], 1):
        print(f"{i}. ID: {coin['id']}")
        print(f"   Name: {coin['name']}")
        print(f"   Symbol: {coin['symbol']}")
        print()
    await coingecko_service.close()

asyncio.run(find_vanry())