export class ShopSystem {
  constructor(game) {
    this.game = game;
    this.items = [
      { id: 'cloth_noble', name: 'زي nobles', rarity: 'Common', price: 300, category: 'clothes', icon: '👗', description: 'زي أنيق لشخصيتك', unlocked: false },
      { id: 'wings_small', name: 'أجنحة صغيرة', rarity: 'Rare', price: 1000, category: 'wings', icon: '🪽', description: 'أجنحة ترفرف عند القفز', unlocked: false },
      { id: 'aura_fire', name: 'هالة نارية', rarity: 'Epic', price: 3000, category: 'effects', icon: '🔥', description: 'تأثير ناري حول الشخصية', unlocked: false },
      { id: 'crown_soma', name: 'تاج سوما', rarity: 'Legendary', price: 8000, category: 'accessories', icon: '👑', description: 'تاج ملكي يرمز للسيادة', unlocked: false },
      { id: 'cloth_royal', name: 'زي ملكي', rarity: 'Legendary', price: 5000, category: 'clothes', icon: '👑', description: 'أجمل أزياء المملكة', unlocked: false },
      { id: 'wings_gold', name: 'أجنحة ذهبية', rarity: 'Mythical', price: 12000, category: 'wings', icon: '✨', description: 'أجنحة من光 والذهب', unlocked: false },
    ];
  }

  buy(itemId) {
    const gm = this.game.gameManager;
    const item = this.items.find(i => i.id === itemId);
    if (!item) return { success: false, message: 'العنصر غير موجود' };
    if (item.unlocked) return { success: false, message: 'تم شراء هذا العنصر مسبقاً' };
    if (!gm.spendCoins(item.price)) return { success: false, message: 'لا توجد عملات كافية' };
    item.unlocked = true;
    gm.addXP(50, 'shop');
    this.game.ui.showMessage(`✅ تم شراء ${item.name}!`);
    this.game.saveSystem.save();
    return { success: true, message: `تم شراء ${item.name}!` };
  }

  getPurchased() {
    return this.items.filter(i => i.unlocked);
  }

  getAvailable() {
    return this.items.filter(i => !i.unlocked);
  }
}
