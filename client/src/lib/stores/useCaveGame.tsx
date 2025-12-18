import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "menu" | "playing" | "paused" | "shop" | "levelComplete" | "gameOver" | "victory";
export type MovementMode = "walking" | "running" | "swimming" | "stealth";
export type WeaponType = "stick" | "knife" | "spear" | "stunDevice";

export interface PlayerStats {
  health: number;
  maxHealth: number;
  oxygen: number;
  maxOxygen: number;
  stamina: number;
  maxStamina: number;
  flashlightBattery: number;
  maxFlashlightBattery: number;
  moveSpeed: number;
  stealthNoise: number;
  staminaRegen: number;
}

export interface Inventory {
  caveShards: number;
  oxygenTanks: number;
  flashlightBatteries: number;
  healingItems: number;
  flashBombs: number;
}

export interface Upgrades {
  oxygenLevel: number;
  speedLevel: number;
  flashlightLevel: number;
  stealthLevel: number;
  staminaLevel: number;
}

export interface LevelData {
  id: number;
  name: string;
  description: string;
  type: "exploration" | "swimming" | "combat" | "stealth" | "puzzle" | "chase" | "boss" | "mixed";
  isUnderwater: boolean;
  hasDarkness: boolean;
  enemies: string[];
  npcs: string[];
  puzzleType?: string;
  dialogue?: string[];
}

export const LEVELS: LevelData[] = [
  { id: 1, name: "Introduction", description: "Learn the basics of cave exploration", type: "exploration", isUnderwater: false, hasDarkness: true, enemies: [], npcs: [], dialogue: ["This cave feels... wrong.", "I should use my flashlight to see."] },
  { id: 2, name: "First Swim", description: "Enter the underwater passages", type: "swimming", isUnderwater: true, hasDarkness: false, enemies: [], npcs: [], dialogue: ["The water is cold...", "I need to watch my oxygen."] },
  { id: 3, name: "First Enemies", description: "Encounter cave creatures", type: "combat", isUnderwater: false, hasDarkness: true, enemies: ["caveCrawler"], npcs: [], dialogue: ["What was that sound?", "I need to defend myself!"] },
  { id: 4, name: "The Lost Diver", description: "Meet a fellow explorer", type: "mixed", isUnderwater: true, hasDarkness: true, enemies: ["caveCrawler"], npcs: ["lostDiver"], puzzleType: "pressurePlate", dialogue: ["Someone else is here..."] },
  { id: 5, name: "Stealth Introduction", description: "Learn to move silently", type: "stealth", isUnderwater: false, hasDarkness: true, enemies: ["blindHunter"], npcs: [], dialogue: ["These creatures are blind...", "I must be quiet."] },
  { id: 6, name: "Timed Oxygen Challenge", description: "Navigate the underwater maze", type: "swimming", isUnderwater: true, hasDarkness: true, enemies: ["shadowEel"], npcs: [], dialogue: ["The air pockets are my lifeline.", "I need to find more oxygen!"] },
  { id: 7, name: "First Chase", description: "Run for your life!", type: "chase", isUnderwater: false, hasDarkness: true, enemies: ["stoneGolem"], npcs: [], dialogue: ["It's waking up!", "RUN!"] },
  { id: 8, name: "Deeper Puzzles", description: "Solve ancient mysteries", type: "puzzle", isUnderwater: false, hasDarkness: true, enemies: [], npcs: ["caveSpirit"], puzzleType: "symbols", dialogue: ["These symbols must mean something..."] },
  { id: 9, name: "Mixed Combat & Stealth", description: "Choose your approach", type: "mixed", isUnderwater: false, hasDarkness: true, enemies: ["caveCrawler", "blindHunter"], npcs: [], dialogue: ["Fight or sneak... the choice is mine."] },
  { id: 10, name: "Midpoint Trial", description: "Prove your worth in combat", type: "combat", isUnderwater: false, hasDarkness: true, enemies: ["caveCrawler", "stoneGolem"], npcs: [], dialogue: ["They're coming from everywhere!", "I must survive!"] },
  { id: 11, name: "Advanced Underwater Threat", description: "Face the water wraith", type: "swimming", isUnderwater: true, hasDarkness: true, enemies: ["waterWraith", "shadowEel"], npcs: [], dialogue: ["Something is watching me...", "The water feels... wrong."] },
  { id: 12, name: "Echo Child", description: "Enter the darkest corridors", type: "exploration", isUnderwater: false, hasDarkness: true, enemies: [], npcs: ["echoChild"], dialogue: ["Who is that child?", "Why are you running?"] },
  { id: 13, name: "Complex Stealth", description: "Navigate the hunter's lair", type: "stealth", isUnderwater: false, hasDarkness: true, enemies: ["blindHunter"], npcs: [], dialogue: ["So many of them...", "One wrong step and it's over."] },
  { id: 14, name: "Sliding & Escape", description: "Descend the dangerous slope", type: "chase", isUnderwater: false, hasDarkness: false, enemies: [], npcs: [], dialogue: ["No going back now!", "Watch out for the rocks!"] },
  { id: 15, name: "First Encounter", description: "Meet the Ancient Guardian", type: "boss", isUnderwater: false, hasDarkness: true, enemies: ["ancientGuardian"], npcs: [], dialogue: ["What... is that?"] },
  { id: 16, name: "Guardian's Challenge", description: "Face the Guardian in battle", type: "boss", isUnderwater: false, hasDarkness: true, enemies: ["ancientGuardian"], npcs: [], dialogue: ["This is the true test.", "I must not fail!"] },
  { id: 17, name: "The Shifting Cave", description: "Navigate the ever-changing maze", type: "puzzle", isUnderwater: false, hasDarkness: true, enemies: [], npcs: ["caveSpirit"], puzzleType: "lightBeam", dialogue: ["The walls are moving!", "Follow the faint glow..."] },
  { id: 18, name: "Approaching the Heart", description: "The final challenges combine", type: "mixed", isUnderwater: true, hasDarkness: true, enemies: ["waterWraith", "blindHunter", "caveCrawler"], npcs: ["whisperer"], dialogue: ["Almost there...", "I can feel it calling me."] },
  { id: 19, name: "Final Gauntlet", description: "Everything you've learned", type: "mixed", isUnderwater: true, hasDarkness: true, enemies: ["stoneGolem", "shadowEel", "blindHunter"], npcs: [], puzzleType: "symbols", dialogue: ["This is it.", "One last push!"] },
  { id: 20, name: "The Heart of Echoes", description: "Reach the luminous chamber", type: "exploration", isUnderwater: false, hasDarkness: false, enemies: [], npcs: ["caveSpirit"], dialogue: ["The light... it's beautiful.", "I made it."] },
];

export const SHOP_ITEMS = {
  upgrades: {
    oxygen: { name: "Oxygen Upgrade", cost: 50, effect: "Increase max oxygen by 20%", maxLevel: 5 },
    speed: { name: "Speed Upgrade", cost: 40, effect: "Increase movement speed by 10%", maxLevel: 5 },
    flashlight: { name: "Flashlight Upgrade", cost: 45, effect: "Increase flashlight range and battery", maxLevel: 5 },
    stealth: { name: "Stealth Upgrade", cost: 55, effect: "Reduce noise when moving", maxLevel: 5 },
    stamina: { name: "Stamina Upgrade", cost: 35, effect: "Increase stamina and regen", maxLevel: 5 },
  },
  consumables: {
    oxygenTank: { name: "Oxygen Tank", cost: 25, effect: "Refill oxygen once" },
    flashlightBattery: { name: "Flashlight Battery", cost: 20, effect: "Refill flashlight battery" },
    healingItem: { name: "Healing Potion", cost: 30, effect: "Restore 50 health" },
    flashBomb: { name: "Flash Bomb", cost: 40, effect: "Stun nearby enemies" },
  },
};

interface CaveGameState {
  phase: GamePhase;
  currentLevel: number;
  movementMode: MovementMode;
  weapon: WeaponType;
  playerStats: PlayerStats;
  inventory: Inventory;
  upgrades: Upgrades;
  flashlightOn: boolean;
  isAttacking: boolean;
  attackType: "light" | "heavy" | null;
  isDodging: boolean;
  currentDialogue: string | null;
  dialogueQueue: string[];
  enemiesDefeated: number;
  shardsCollectedThisLevel: number;

  setPhase: (phase: GamePhase) => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  openShop: () => void;
  closeShop: () => void;
  completeLevel: () => void;
  nextLevel: () => void;
  restartGame: () => void;
  gameOver: () => void;
  
  setMovementMode: (mode: MovementMode) => void;
  toggleFlashlight: () => void;
  
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  useOxygen: (amount: number) => void;
  refillOxygen: () => void;
  useStamina: (amount: number) => void;
  regenStamina: (amount: number) => void;
  useBattery: (amount: number) => void;
  refillBattery: () => void;
  
  attack: (type: "light" | "heavy") => void;
  dodge: () => void;
  
  collectShards: (amount: number) => void;
  purchaseUpgrade: (type: keyof Upgrades) => boolean;
  purchaseConsumable: (type: keyof Inventory) => boolean;
  useConsumable: (type: "oxygenTanks" | "flashlightBatteries" | "healingItems" | "flashBombs") => boolean;
  
  showDialogue: (text: string) => void;
  hideDialogue: () => void;
  queueDialogue: (texts: string[]) => void;
  nextDialogue: () => void;
  
  defeatEnemy: (shards: number) => void;
  getWeaponForLevel: (level: number) => WeaponType;
}

const getBaseStats = (): PlayerStats => ({
  health: 100,
  maxHealth: 100,
  oxygen: 100,
  maxOxygen: 100,
  stamina: 100,
  maxStamina: 100,
  flashlightBattery: 100,
  maxFlashlightBattery: 100,
  moveSpeed: 1,
  stealthNoise: 1,
  staminaRegen: 0.5,
});

const getBaseInventory = (): Inventory => ({
  caveShards: 0,
  oxygenTanks: 1,
  flashlightBatteries: 1,
  healingItems: 1,
  flashBombs: 0,
});

const getBaseUpgrades = (): Upgrades => ({
  oxygenLevel: 0,
  speedLevel: 0,
  flashlightLevel: 0,
  stealthLevel: 0,
  staminaLevel: 0,
});

export const useCaveGame = create<CaveGameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "menu",
    currentLevel: 1,
    movementMode: "walking",
    weapon: "stick",
    playerStats: getBaseStats(),
    inventory: getBaseInventory(),
    upgrades: getBaseUpgrades(),
    flashlightOn: true,
    isAttacking: false,
    attackType: null,
    isDodging: false,
    currentDialogue: null,
    dialogueQueue: [],
    enemiesDefeated: 0,
    shardsCollectedThisLevel: 0,

    setPhase: (phase) => set({ phase }),
    
    startGame: () => {
      const stats = getBaseStats();
      set({
        phase: "playing",
        currentLevel: 1,
        playerStats: stats,
        inventory: getBaseInventory(),
        upgrades: getBaseUpgrades(),
        weapon: "stick",
        enemiesDefeated: 0,
        shardsCollectedThisLevel: 0,
      });
    },
    
    pauseGame: () => set({ phase: "paused" }),
    resumeGame: () => set({ phase: "playing" }),
    openShop: () => set({ phase: "shop" }),
    closeShop: () => set({ phase: "levelComplete" }),
    
    completeLevel: () => {
      const { currentLevel, inventory, shardsCollectedThisLevel } = get();
      if (currentLevel >= 20) {
        set({ phase: "victory" });
      } else {
        set({ 
          phase: "levelComplete",
          inventory: {
            ...inventory,
            caveShards: inventory.caveShards + shardsCollectedThisLevel,
          },
        });
      }
    },
    
    nextLevel: () => {
      const { currentLevel, upgrades, playerStats } = get();
      const nextLvl = currentLevel + 1;
      const newWeapon = get().getWeaponForLevel(nextLvl);
      
      const newStats = { ...playerStats };
      newStats.health = newStats.maxHealth;
      newStats.oxygen = newStats.maxOxygen;
      newStats.stamina = newStats.maxStamina;
      newStats.flashlightBattery = newStats.maxFlashlightBattery;
      
      set({
        phase: "playing",
        currentLevel: nextLvl,
        weapon: newWeapon,
        playerStats: newStats,
        shardsCollectedThisLevel: 0,
        movementMode: "walking",
      });
    },
    
    restartGame: () => {
      set({
        phase: "menu",
        currentLevel: 1,
        movementMode: "walking",
        weapon: "stick",
        playerStats: getBaseStats(),
        inventory: getBaseInventory(),
        upgrades: getBaseUpgrades(),
        flashlightOn: true,
        isAttacking: false,
        attackType: null,
        isDodging: false,
        currentDialogue: null,
        dialogueQueue: [],
        enemiesDefeated: 0,
        shardsCollectedThisLevel: 0,
      });
    },
    
    gameOver: () => set({ phase: "gameOver" }),
    
    setMovementMode: (mode) => set({ movementMode: mode }),
    
    toggleFlashlight: () => set((state) => ({ flashlightOn: !state.flashlightOn })),
    
    takeDamage: (amount) => {
      const { playerStats } = get();
      const newHealth = Math.max(0, playerStats.health - amount);
      if (newHealth <= 0) {
        get().gameOver();
      }
      set({ playerStats: { ...playerStats, health: newHealth } });
    },
    
    heal: (amount) => {
      const { playerStats } = get();
      const newHealth = Math.min(playerStats.maxHealth, playerStats.health + amount);
      set({ playerStats: { ...playerStats, health: newHealth } });
    },
    
    useOxygen: (amount) => {
      const { playerStats } = get();
      const newOxygen = Math.max(0, playerStats.oxygen - amount);
      if (newOxygen <= 0) {
        get().takeDamage(5);
      }
      set({ playerStats: { ...playerStats, oxygen: newOxygen } });
    },
    
    refillOxygen: () => {
      const { playerStats } = get();
      set({ playerStats: { ...playerStats, oxygen: playerStats.maxOxygen } });
    },
    
    useStamina: (amount) => {
      const { playerStats } = get();
      const newStamina = Math.max(0, playerStats.stamina - amount);
      set({ playerStats: { ...playerStats, stamina: newStamina } });
    },
    
    regenStamina: (amount) => {
      const { playerStats } = get();
      const newStamina = Math.min(playerStats.maxStamina, playerStats.stamina + amount);
      set({ playerStats: { ...playerStats, stamina: newStamina } });
    },
    
    useBattery: (amount) => {
      const { playerStats, flashlightOn } = get();
      if (!flashlightOn) return;
      const newBattery = Math.max(0, playerStats.flashlightBattery - amount);
      if (newBattery <= 0) {
        set({ flashlightOn: false });
      }
      set({ playerStats: { ...playerStats, flashlightBattery: newBattery } });
    },
    
    refillBattery: () => {
      const { playerStats } = get();
      set({ playerStats: { ...playerStats, flashlightBattery: playerStats.maxFlashlightBattery } });
    },
    
    attack: (type) => {
      const { playerStats, isAttacking } = get();
      if (isAttacking) return;
      
      const staminaCost = type === "light" ? 10 : 25;
      if (playerStats.stamina < staminaCost) return;
      
      get().useStamina(staminaCost);
      set({ isAttacking: true, attackType: type });
      
      setTimeout(() => {
        set({ isAttacking: false, attackType: null });
      }, type === "light" ? 300 : 600);
    },
    
    dodge: () => {
      const { playerStats, isDodging } = get();
      if (isDodging || playerStats.stamina < 20) return;
      
      get().useStamina(20);
      set({ isDodging: true });
      
      setTimeout(() => {
        set({ isDodging: false });
      }, 400);
    },
    
    collectShards: (amount) => {
      set((state) => ({
        shardsCollectedThisLevel: state.shardsCollectedThisLevel + amount,
      }));
    },
    
    purchaseUpgrade: (type) => {
      const { inventory, upgrades, playerStats } = get();
      const upgradeKey = type as keyof typeof SHOP_ITEMS.upgrades;
      const item = SHOP_ITEMS.upgrades[upgradeKey];
      const currentLevel = upgrades[type];
      
      if (currentLevel >= item.maxLevel) return false;
      if (inventory.caveShards < item.cost) return false;
      
      const newUpgrades = { ...upgrades, [type]: currentLevel + 1 };
      const newStats = { ...playerStats };
      
      switch (type) {
        case "oxygenLevel":
          newStats.maxOxygen *= 1.2;
          newStats.oxygen = newStats.maxOxygen;
          break;
        case "speedLevel":
          newStats.moveSpeed *= 1.1;
          break;
        case "flashlightLevel":
          newStats.maxFlashlightBattery *= 1.2;
          newStats.flashlightBattery = newStats.maxFlashlightBattery;
          break;
        case "stealthLevel":
          newStats.stealthNoise *= 0.85;
          break;
        case "staminaLevel":
          newStats.maxStamina *= 1.15;
          newStats.staminaRegen *= 1.2;
          newStats.stamina = newStats.maxStamina;
          break;
      }
      
      set({
        inventory: { ...inventory, caveShards: inventory.caveShards - item.cost },
        upgrades: newUpgrades,
        playerStats: newStats,
      });
      
      return true;
    },
    
    purchaseConsumable: (type) => {
      const { inventory } = get();
      const typeStr = type as string;
      const item = SHOP_ITEMS.consumables[typeStr as keyof typeof SHOP_ITEMS.consumables];
      
      if (!item || inventory.caveShards < item.cost) return false;
      
      const inventoryKey = typeStr === "oxygenTank" ? "oxygenTanks" 
        : typeStr === "flashlightBattery" ? "flashlightBatteries"
        : typeStr === "healingItem" ? "healingItems"
        : "flashBombs";
      
      set({
        inventory: {
          ...inventory,
          caveShards: inventory.caveShards - item.cost,
          [inventoryKey]: (inventory as any)[inventoryKey] + 1,
        },
      });
      
      return true;
    },
    
    useConsumable: (type) => {
      const { inventory } = get();
      if (inventory[type] <= 0) return false;
      
      switch (type) {
        case "oxygenTanks":
          get().refillOxygen();
          break;
        case "flashlightBatteries":
          get().refillBattery();
          break;
        case "healingItems":
          get().heal(50);
          break;
        case "flashBombs":
          break;
      }
      
      set({
        inventory: { ...inventory, [type]: inventory[type] - 1 },
      });
      
      return true;
    },
    
    showDialogue: (text) => set({ currentDialogue: text }),
    hideDialogue: () => set({ currentDialogue: null }),
    
    queueDialogue: (texts) => set({ dialogueQueue: texts, currentDialogue: texts[0] || null }),
    
    nextDialogue: () => {
      const { dialogueQueue } = get();
      if (dialogueQueue.length <= 1) {
        set({ dialogueQueue: [], currentDialogue: null });
      } else {
        const newQueue = dialogueQueue.slice(1);
        set({ dialogueQueue: newQueue, currentDialogue: newQueue[0] });
      }
    },
    
    defeatEnemy: (shards) => {
      set((state) => ({
        enemiesDefeated: state.enemiesDefeated + 1,
        shardsCollectedThisLevel: state.shardsCollectedThisLevel + shards,
      }));
    },
    
    getWeaponForLevel: (level) => {
      if (level <= 5) return "stick";
      if (level <= 10) return "knife";
      if (level <= 15) return "spear";
      return "stunDevice";
    },
  }))
);
