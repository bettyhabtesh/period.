import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useUserStore } from '../src/store';
import { SHOP_ITEMS, ShopCategory } from '../src/constants/shop';
import { GlassCard } from '../src/components/GlassCard';
import { COLORS } from '../src/constants/theme';

const CATEGORIES: ShopCategory[] = ['dresses', 'hairstyles', 'accessories', 'backgrounds', 'skins'];

export default function ShopScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { coins, level, inventory, purchaseItem } = useUserStore();
  const [category, setCategory] = useState<ShopCategory>('dresses');

  const items = SHOP_ITEMS.filter((i) => i.category === category);

  const handlePurchase = (itemId: string, price: number, name: string, levelRequired: number) => {
    if (inventory.includes(itemId)) {
      Alert.alert('Already owned', `You already have ${name}`);
      return;
    }
    if (level < levelRequired) {
      Alert.alert('Level too low', `Requires level ${levelRequired}`);
      return;
    }
    if (price === 0) {
      Alert.alert('Special item', 'This item is earned through achievements');
      return;
    }
    if (purchaseItem(itemId, price)) {
      Alert.alert('Purchased! 🎉', `${name} is now in your inventory`);
    } else {
      Alert.alert('Not enough coins', `You need ${price} coins`);
    }
  };

  return (
    <LinearGradient colors={['#0D051A', '#1A0D2D', '#0D0A1A']} style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Royal Shop 👑</Text>
          <View style={styles.coinBadge}>
            <Text style={styles.coinText}>🪙 {coins}</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => setCategory(cat)}
              style={[styles.catBtn, category === cat && styles.catBtnActive]}
            >
              <Text style={[styles.catText, category === cat && { color: '#fff' }]}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.grid}>
          {items.map((item, i) => {
            const owned = inventory.includes(item.id);
            const canAfford = coins >= item.price;
            return (
              <Animated.View key={item.id} entering={FadeInDown.delay(i * 50).duration(300)}>
                <GlassCard style={styles.itemCard} padding={16}>
                  <Text style={styles.itemEmoji}>{item.emoji}</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDesc}>{item.description}</Text>
                  {owned ? (
                    <View style={styles.ownedBadge}>
                      <Text style={styles.ownedText}>Owned ✓</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.buyBtn, !canAfford && item.price > 0 && styles.buyBtnDisabled]}
                      onPress={() => handlePurchase(item.id, item.price, item.name, item.levelRequired)}
                    >
                      <Text style={styles.buyText}>
                        {item.price === 0 ? '🔒 Unlock' : `🪙 ${item.price}`}
                      </Text>
                    </TouchableOpacity>
                  )}
                </GlassCard>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#fff', fontSize: 20, fontWeight: '800' },
  coinBadge: {
    backgroundColor: 'rgba(246,201,14,0.2)', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(246,201,14,0.4)',
  },
  coinText: { color: COLORS.gold, fontSize: 14, fontWeight: '800' },
  categories: { marginBottom: 4 },
  catBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  catBtnActive: { backgroundColor: COLORS.purple },
  catText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  itemCard: { width: 160, borderRadius: 20, gap: 8, alignItems: 'center' },
  itemEmoji: { fontSize: 40 },
  itemName: { color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  itemDesc: { color: 'rgba(255,255,255,0.5)', fontSize: 11, textAlign: 'center' },
  buyBtn: {
    backgroundColor: COLORS.gold, borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 8, marginTop: 4,
  },
  buyBtnDisabled: { opacity: 0.4 },
  buyText: { color: '#1A0D2D', fontSize: 13, fontWeight: '800' },
  ownedBadge: {
    backgroundColor: 'rgba(56,161,105,0.3)', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6, marginTop: 4,
  },
  ownedText: { color: '#68D391', fontSize: 12, fontWeight: '700' },
});
