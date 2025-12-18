import { useEffect, useState } from "react";
import { useCaveGame, LEVELS, SHOP_ITEMS } from "@/lib/stores/useCaveGame";
import { useIsMobile } from "@/hooks/use-is-mobile";

function HealthBar() {
  const { playerStats } = useCaveGame();
  const percent = (playerStats.health / playerStats.maxHealth) * 100;
  
  return (
    <div className="flex items-center gap-2">
      <span className="text-red-400 text-sm font-bold">HP</span>
      <div className="w-32 h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-600">
        <div 
          className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-white text-xs">{Math.floor(playerStats.health)}</span>
    </div>
  );
}

function OxygenBar() {
  const { playerStats, currentLevel } = useCaveGame();
  const levelData = LEVELS[currentLevel - 1];
  
  if (!levelData?.isUnderwater) return null;
  
  const percent = (playerStats.oxygen / playerStats.maxOxygen) * 100;
  const isLow = percent < 30;
  
  return (
    <div className="flex items-center gap-2">
      <span className={`text-sm font-bold ${isLow ? 'text-red-400 animate-pulse' : 'text-blue-400'}`}>O2</span>
      <div className="w-32 h-4 bg-gray-800 rounded-full overflow-hidden border border-gray-600">
        <div 
          className={`h-full transition-all duration-200 ${isLow ? 'bg-gradient-to-r from-red-600 to-orange-400' : 'bg-gradient-to-r from-blue-600 to-cyan-400'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-white text-xs">{Math.floor(playerStats.oxygen)}</span>
    </div>
  );
}

function StaminaBar() {
  const { playerStats } = useCaveGame();
  const percent = (playerStats.stamina / playerStats.maxStamina) * 100;
  
  return (
    <div className="flex items-center gap-2">
      <span className="text-yellow-400 text-sm font-bold">ST</span>
      <div className="w-24 h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-600">
        <div 
          className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 transition-all duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function FlashlightIndicator() {
  const { playerStats, flashlightOn, currentLevel } = useCaveGame();
  const levelData = LEVELS[currentLevel - 1];
  
  if (!levelData?.hasDarkness) return null;
  
  const percent = (playerStats.flashlightBattery / playerStats.maxFlashlightBattery) * 100;
  const isLow = percent < 20;
  
  return (
    <div className="flex items-center gap-2">
      <span className={`text-sm ${flashlightOn ? (isLow ? 'text-orange-400' : 'text-yellow-300') : 'text-gray-500'}`}>
        {flashlightOn ? '💡' : '🔦'}
      </span>
      <div className="w-20 h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-600">
        <div 
          className={`h-full transition-all duration-200 ${isLow ? 'bg-orange-500' : 'bg-yellow-400'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function LevelInfo() {
  const { currentLevel } = useCaveGame();
  const levelData = LEVELS[currentLevel - 1];
  
  return (
    <div className="text-center">
      <div className="text-lg font-bold text-white">Level {currentLevel}</div>
      <div className="text-sm text-gray-300">{levelData?.name}</div>
    </div>
  );
}

function ShardsDisplay() {
  const { inventory, shardsCollectedThisLevel } = useCaveGame();
  
  return (
    <div className="flex items-center gap-2 bg-gray-800/80 px-3 py-1 rounded-lg">
      <span className="text-purple-400">💎</span>
      <span className="text-white font-bold">{inventory.caveShards}</span>
      {shardsCollectedThisLevel > 0 && (
        <span className="text-green-400 text-sm">+{shardsCollectedThisLevel}</span>
      )}
    </div>
  );
}

function InventoryQuickbar() {
  const { inventory, useConsumable } = useCaveGame();
  const isMobile = useIsMobile();
  
  const items = [
    { key: "oxygenTanks" as const, icon: "🫧", count: inventory.oxygenTanks, label: "O2" },
    { key: "flashlightBatteries" as const, icon: "🔋", count: inventory.flashlightBatteries, label: "Bat" },
    { key: "healingItems" as const, icon: "❤️‍🩹", count: inventory.healingItems, label: "Heal" },
    { key: "flashBombs" as const, icon: "💥", count: inventory.flashBombs, label: "Bomb" },
  ];
  
  return (
    <div className="flex gap-2">
      {items.map((item) => (
        <button
          key={item.key}
          onClick={() => useConsumable(item.key)}
          disabled={item.count <= 0}
          className={`
            flex flex-col items-center justify-center
            ${isMobile ? 'w-12 h-12' : 'w-10 h-10'}
            bg-gray-800/80 rounded-lg border border-gray-600
            ${item.count > 0 ? 'hover:bg-gray-700 cursor-pointer' : 'opacity-50 cursor-not-allowed'}
            transition-colors
          `}
        >
          <span className="text-lg">{item.icon}</span>
          <span className="text-xs text-white">{item.count}</span>
        </button>
      ))}
    </div>
  );
}

function DialogueBox() {
  const { currentDialogue, nextDialogue, dialogueQueue } = useCaveGame();
  
  if (!currentDialogue) return null;
  
  return (
    <div 
      className="absolute bottom-20 left-1/2 transform -translate-x-1/2 w-11/12 max-w-xl"
      onClick={nextDialogue}
    >
      <div className="bg-gray-900/95 border border-gray-600 rounded-lg p-4 cursor-pointer">
        <p className="text-white text-lg text-center">{currentDialogue}</p>
        {dialogueQueue.length > 1 && (
          <p className="text-gray-400 text-sm text-center mt-2">Click to continue...</p>
        )}
      </div>
    </div>
  );
}

function MobileControls() {
  const isMobile = useIsMobile();
  const { attack, dodge, toggleFlashlight, setMovementMode, movementMode } = useCaveGame();
  
  if (!isMobile) return null;
  
  return (
    <>
      <div className="absolute bottom-8 left-8 flex flex-col gap-2">
        <div className="flex justify-center">
          <button
            className="w-14 h-14 bg-gray-800/80 rounded-full border-2 border-gray-500 text-white text-2xl active:bg-gray-600"
            onTouchStart={() => {
              const event = new KeyboardEvent('keydown', { code: 'KeyW' });
              window.dispatchEvent(event);
            }}
            onTouchEnd={() => {
              const event = new KeyboardEvent('keyup', { code: 'KeyW' });
              window.dispatchEvent(event);
            }}
          >
            ▲
          </button>
        </div>
        <div className="flex gap-2">
          <button
            className="w-14 h-14 bg-gray-800/80 rounded-full border-2 border-gray-500 text-white text-2xl active:bg-gray-600"
            onTouchStart={() => {
              const event = new KeyboardEvent('keydown', { code: 'KeyA' });
              window.dispatchEvent(event);
            }}
            onTouchEnd={() => {
              const event = new KeyboardEvent('keyup', { code: 'KeyA' });
              window.dispatchEvent(event);
            }}
          >
            ◀
          </button>
          <button
            className="w-14 h-14 bg-gray-800/80 rounded-full border-2 border-gray-500 text-white text-2xl active:bg-gray-600"
            onTouchStart={() => {
              const event = new KeyboardEvent('keydown', { code: 'KeyS' });
              window.dispatchEvent(event);
            }}
            onTouchEnd={() => {
              const event = new KeyboardEvent('keyup', { code: 'KeyS' });
              window.dispatchEvent(event);
            }}
          >
            ▼
          </button>
          <button
            className="w-14 h-14 bg-gray-800/80 rounded-full border-2 border-gray-500 text-white text-2xl active:bg-gray-600"
            onTouchStart={() => {
              const event = new KeyboardEvent('keydown', { code: 'KeyD' });
              window.dispatchEvent(event);
            }}
            onTouchEnd={() => {
              const event = new KeyboardEvent('keyup', { code: 'KeyD' });
              window.dispatchEvent(event);
            }}
          >
            ▶
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-8 right-8 flex flex-col gap-3">
        <button
          onClick={() => attack("light")}
          className="w-16 h-16 bg-red-800/80 rounded-full border-2 border-red-500 text-white text-sm font-bold active:bg-red-600"
        >
          Attack
        </button>
        <button
          onClick={() => attack("heavy")}
          className="w-14 h-14 bg-orange-800/80 rounded-full border-2 border-orange-500 text-white text-xs font-bold active:bg-orange-600"
        >
          Heavy
        </button>
        <button
          onClick={dodge}
          className="w-12 h-12 bg-blue-800/80 rounded-full border-2 border-blue-500 text-white text-xs font-bold active:bg-blue-600"
        >
          Dodge
        </button>
      </div>
      
      <div className="absolute top-1/2 right-4 flex flex-col gap-2">
        <button
          onClick={toggleFlashlight}
          className="w-10 h-10 bg-yellow-800/80 rounded-lg border border-yellow-500 text-xl active:bg-yellow-600"
        >
          💡
        </button>
        <button
          onClick={() => setMovementMode(movementMode === "stealth" ? "walking" : "stealth")}
          className={`w-10 h-10 rounded-lg border text-xl ${
            movementMode === "stealth" 
              ? 'bg-purple-600/80 border-purple-400' 
              : 'bg-gray-800/80 border-gray-500'
          }`}
        >
          🤫
        </button>
        <button
          onClick={() => setMovementMode(movementMode === "running" ? "walking" : "running")}
          className={`w-10 h-10 rounded-lg border text-xl ${
            movementMode === "running" 
              ? 'bg-green-600/80 border-green-400' 
              : 'bg-gray-800/80 border-gray-500'
          }`}
        >
          🏃
        </button>
      </div>
    </>
  );
}

function WeaponDisplay() {
  const { weapon, isAttacking, attackType } = useCaveGame();
  
  const weaponInfo = {
    stick: { name: "Stick", icon: "🪵" },
    knife: { name: "Knife", icon: "🔪" },
    spear: { name: "Spear", icon: "🔱" },
    stunDevice: { name: "Stun Device", icon: "⚡" },
  };
  
  const info = weaponInfo[weapon];
  
  return (
    <div className={`flex items-center gap-2 bg-gray-800/80 px-3 py-2 rounded-lg ${isAttacking ? 'ring-2 ring-red-500' : ''}`}>
      <span className="text-2xl">{info.icon}</span>
      <span className="text-white text-sm">{info.name}</span>
      {isAttacking && (
        <span className="text-red-400 text-xs animate-pulse">
          {attackType === "heavy" ? "HEAVY!" : "HIT!"}
        </span>
      )}
    </div>
  );
}

function MovementModeIndicator() {
  const { movementMode } = useCaveGame();
  
  const modeInfo = {
    walking: { label: "Walking", color: "text-gray-400" },
    running: { label: "Running", color: "text-green-400" },
    swimming: { label: "Swimming", color: "text-blue-400" },
    stealth: { label: "Stealth", color: "text-purple-400" },
  };
  
  const info = modeInfo[movementMode];
  
  return (
    <div className={`text-sm font-medium ${info.color}`}>
      {info.label}
    </div>
  );
}

export function GameUI() {
  const { phase, currentLevel, pauseGame, resumeGame } = useCaveGame();
  const isMobile = useIsMobile();
  
  if (phase !== "playing" && phase !== "paused") return null;
  
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-auto">
        <HealthBar />
        <OxygenBar />
        <StaminaBar />
        <FlashlightIndicator />
        <MovementModeIndicator />
      </div>
      
      <div className="absolute top-4 right-4 flex flex-col gap-2 items-end pointer-events-auto">
        <LevelInfo />
        <ShardsDisplay />
        <WeaponDisplay />
        <button
          onClick={phase === "paused" ? resumeGame : pauseGame}
          className="bg-gray-800/80 px-4 py-2 rounded-lg border border-gray-600 text-white hover:bg-gray-700 transition-colors"
        >
          {phase === "paused" ? "Resume" : "Pause"}
        </button>
      </div>
      
      <div className="absolute bottom-4 left-4 pointer-events-auto">
        <InventoryQuickbar />
      </div>
      
      <div className="pointer-events-auto">
        <DialogueBox />
        <MobileControls />
      </div>
      
      {phase === "paused" && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-auto">
          <div className="bg-gray-900 p-8 rounded-xl border border-gray-600 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Paused</h2>
            <p className="text-gray-400 mb-6">Level {currentLevel}: {LEVELS[currentLevel - 1]?.name}</p>
            <div className="flex flex-col gap-3">
              <button
                onClick={resumeGame}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors"
              >
                Resume
              </button>
            </div>
          </div>
        </div>
      )}
      
      {!isMobile && (
        <div className="absolute bottom-4 right-4 text-gray-500 text-xs">
          <div>WASD - Move | Shift - Run | Ctrl - Stealth</div>
          <div>J - Light Attack | K - Heavy Attack | Space - Dodge</div>
          <div>F - Flashlight | Click to look around</div>
        </div>
      )}
    </div>
  );
}
