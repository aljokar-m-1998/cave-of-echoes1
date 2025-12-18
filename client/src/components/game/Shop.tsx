import { useCaveGame, SHOP_ITEMS, LEVELS } from "@/lib/stores/useCaveGame";

export function Shop() {
  const { 
    phase, 
    inventory, 
    upgrades, 
    purchaseUpgrade, 
    purchaseConsumable,
    closeShop,
    nextLevel,
    currentLevel,
  } = useCaveGame();
  
  if (phase !== "shop") return null;
  
  const nextLevelData = LEVELS[currentLevel];
  
  return (
    <div className="absolute inset-0 bg-black/95 flex items-center justify-center p-4 overflow-auto">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-white">Cave Shop</h2>
          <div className="flex items-center gap-2 bg-purple-900/50 px-4 py-2 rounded-lg">
            <span className="text-2xl">💎</span>
            <span className="text-2xl font-bold text-purple-300">{inventory.caveShards}</span>
          </div>
        </div>
        
        <div className="mb-8">
          <h3 className="text-xl font-bold text-blue-400 mb-4">Upgrades</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(SHOP_ITEMS.upgrades).map(([key, item]) => {
              const upgradeKey = `${key}Level` as keyof typeof upgrades;
              const currentLevel = upgrades[upgradeKey] || 0;
              const isMaxed = currentLevel >= item.maxLevel;
              const canAfford = inventory.caveShards >= item.cost;
              
              return (
                <div 
                  key={key}
                  className={`p-4 rounded-lg border ${
                    isMaxed 
                      ? 'bg-green-900/30 border-green-700' 
                      : 'bg-gray-800 border-gray-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-white">{item.name}</h4>
                    <span className="text-sm text-gray-400">
                      Lv.{currentLevel}/{item.maxLevel}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mb-3">{item.effect}</p>
                  {!isMaxed && (
                    <button
                      onClick={() => purchaseUpgrade(upgradeKey)}
                      disabled={!canAfford}
                      className={`w-full py-2 rounded-lg font-bold transition-colors ${
                        canAfford
                          ? 'bg-blue-600 text-white hover:bg-blue-500'
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      💎 {item.cost}
                    </button>
                  )}
                  {isMaxed && (
                    <div className="w-full py-2 text-center text-green-400 font-bold">
                      MAXED
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="mb-8">
          <h3 className="text-xl font-bold text-green-400 mb-4">Consumables</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(SHOP_ITEMS.consumables).map(([key, item]) => {
              const canAfford = inventory.caveShards >= item.cost;
              const inventoryKey = key === "oxygenTank" ? "oxygenTanks" 
                : key === "flashlightBattery" ? "flashlightBatteries"
                : key === "healingItem" ? "healingItems"
                : "flashBombs";
              const owned = inventory[inventoryKey as keyof typeof inventory];
              
              const icons: Record<string, string> = {
                oxygenTank: "🫧",
                flashlightBattery: "🔋",
                healingItem: "❤️‍🩹",
                flashBomb: "💥",
              };
              
              return (
                <div 
                  key={key}
                  className="p-3 bg-gray-800 rounded-lg border border-gray-700"
                >
                  <div className="text-center mb-2">
                    <span className="text-3xl">{icons[key]}</span>
                  </div>
                  <h4 className="font-bold text-white text-sm text-center mb-1">{item.name}</h4>
                  <p className="text-xs text-gray-400 text-center mb-2">Owned: {owned}</p>
                  <button
                    onClick={() => purchaseConsumable(key as any)}
                    disabled={!canAfford}
                    className={`w-full py-1 rounded text-sm font-bold transition-colors ${
                      canAfford
                        ? 'bg-green-600 text-white hover:bg-green-500'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    💎 {item.cost}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        
        {nextLevelData && (
          <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-600">
            <h3 className="text-lg font-bold text-white mb-2">Next Level Preview</h3>
            <p className="text-cyan-400 font-medium">Level {currentLevel + 1}: {nextLevelData.name}</p>
            <p className="text-gray-400 text-sm">{nextLevelData.description}</p>
            <div className="flex gap-2 mt-2">
              {nextLevelData.isUnderwater && (
                <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded">Underwater</span>
              )}
              {nextLevelData.hasDarkness && (
                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">Dark</span>
              )}
              {nextLevelData.enemies.length > 0 && (
                <span className="text-xs bg-red-900/50 text-red-300 px-2 py-1 rounded">Combat</span>
              )}
            </div>
          </div>
        )}
        
        <div className="flex gap-4">
          <button
            onClick={closeShop}
            className="flex-1 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Back
          </button>
          <button
            onClick={nextLevel}
            className="flex-1 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg hover:from-green-500 hover:to-emerald-500 transition-colors"
          >
            Continue to Level {currentLevel + 1} →
          </button>
        </div>
      </div>
    </div>
  );
}

export function LevelComplete() {
  const { phase, currentLevel, shardsCollectedThisLevel, enemiesDefeated, openShop, nextLevel } = useCaveGame();
  
  if (phase !== "levelComplete") return null;
  
  const levelData = LEVELS[currentLevel - 1];
  
  return (
    <div className="absolute inset-0 bg-black/90 flex items-center justify-center">
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 text-center max-w-md">
        <h2 className="text-4xl font-bold text-green-400 mb-2">Level Complete!</h2>
        <p className="text-xl text-white mb-6">{levelData?.name}</p>
        
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-gray-400">Shards Collected:</span>
            <span className="text-purple-400 font-bold">+{shardsCollectedThisLevel} 💎</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Enemies Defeated:</span>
            <span className="text-red-400 font-bold">{enemiesDefeated}</span>
          </div>
        </div>
        
        <div className="flex flex-col gap-3">
          <button
            onClick={openShop}
            className="px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-500 transition-colors"
          >
            💎 Open Shop
          </button>
          <button
            onClick={nextLevel}
            className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-500 transition-colors"
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}
