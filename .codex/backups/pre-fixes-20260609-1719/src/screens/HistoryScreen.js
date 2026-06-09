import { StyleSheet, Text, View, FlatList } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';

// ─── TOKENS (mesmos do HomeScreen) ────────────────────────
const C = {
  bg:        '#0A0A0F',
  surface:   '#10101A',
  surfaceAlt:'#12121C',
  border:    '#1E1E2E',
  borderSub: '#1A1A26',
  muted:     '#3A3A5A',
  mutedDark: '#2A2A3A',
  text:      '#FFFFFF',
  cyan:      '#00D4FF',
  rose:      '#FF3B5C',
  amber:     '#FFB800',
  green:     '#00FF88',
};

// ─── SEVERIDADE ───────────────────────────────────────────
const getVariant = (g) => {
  if (g >= 2.5) return 'alert';
  if (g >= 1.5) return 'warn';
  return 'ok';
};

const variantConfig = {
  alert: {
    cardBorder:   '#FF3B5C40',
    cardBg:       '#130A0C',
    iconBg:       '#2A0810',
    iconBorder:   '#FF3B5C30',
    valueColor:   '#FF3B5C',
    iconStroke:   '#FF3B5C',
    icon:         'alert',
  },
  warn: {
    cardBorder:   '#FFB80040',
    cardBg:       '#110F05',
    iconBg:       '#1A1200',
    iconBorder:   '#FFB80030',
    valueColor:   '#FFB800',
    iconStroke:   '#FFB800',
    icon:         'warn',
  },
  ok: {
    cardBorder:   '#00FF8830',
    cardBg:       '#05100A',
    iconBg:       '#051A0F',
    iconBorder:   '#00FF8830',
    valueColor:   '#00FF88',
    iconStroke:   '#00FF88',
    icon:         'ok',
  },
};

// ─── ÍCONE SVG POR VARIANTE ───────────────────────────────
function ItemIcon({ variant, stroke }) {
  if (variant === 'alert') return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Path d="M9 3L16 15H2L9 3Z" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
      <Line x1={9} y1={8} x2={9} y2={11.5} stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={9} cy={13.5} r={0.8} fill={stroke} />
    </Svg>
  );
  if (variant === 'warn') return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Circle cx={9} cy={9} r={6.5} stroke={stroke} strokeWidth={1.6} />
      <Line x1={9} y1={6} x2={9} y2={10} stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
      <Circle cx={9} cy={12} r={0.8} fill={stroke} />
    </Svg>
  );
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <Circle cx={9} cy={9} r={6.5} stroke={stroke} strokeWidth={1.6} />
      <Path d="M6 9.5L8 11.5L12 7" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── CARD DO HISTÓRICO ────────────────────────────────────
function HistoryCard({ item, index, total }) {
  const variant = getVariant(item.value);
  const cfg     = variantConfig[variant];
  const num     = total - index;

  return (
    <View style={[styles.historyItem, { backgroundColor: cfg.cardBg, borderColor: cfg.cardBorder }]}>

      {/* índice */}
      <Text style={styles.itemIndex}>{String(num).padStart(2, '0')}</Text>

      {/* ícone */}
      <View style={[styles.itemIcon, { backgroundColor: cfg.iconBg, borderColor: cfg.iconBorder }]}>
        <ItemIcon variant={cfg.icon} stroke={cfg.iconStroke} />
      </View>

      {/* corpo */}
      <View style={styles.itemBody}>
        <Text style={styles.itemDate}>{item.time}</Text>
        <Text style={[styles.itemImpact, { color: cfg.valueColor }]}>
          {item.value.toFixed(2)} G
        </Text>
      </View>

      {/* badge salvo */}
      <View style={styles.saveBadge}>
        <View style={styles.saveDot} />
        <Text style={styles.saveText}>Salvo</Text>
      </View>

    </View>
  );
}

// ─── SUMMARY CARDS ────────────────────────────────────────
function SummaryRow({ history }) {
  const maxG = history.length > 0 ? Math.max(...history.map(h => h.value)) : 0;

  const axisCounts = { X: 0, Y: 0, Z: 0 };
  history.forEach(h => {
    if (h.dominantAxis) axisCounts[h.dominantAxis]++;
  });
  const dominant = Object.entries(axisCounts).sort((a, b) => b[1] - a[1])[0];
  const dominantName  = dominant ? dominant[0] : '—';
  const dominantCount = dominant ? dominant[1] : 0;

  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Maior Impacto</Text>
        <Text style={[styles.summaryVal, { color: C.rose }]}>
          {maxG.toFixed(2)}<Text style={styles.summaryUnit}> G</Text>
        </Text>
        <Text style={styles.summarySub}>de todos</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Eixo Dominante</Text>
        <Text style={[styles.summaryVal, { color: C.amber }]}>{dominantName}</Text>
        <Text style={styles.summarySub}>{dominantCount > 0 ? `${dominantCount} de ${history.length}` : '—'}</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Salvamentos</Text>
        <Text style={[styles.summaryVal, { color: C.green }]}>{history.length}</Text>
        <Text style={styles.summarySub}>todos salvos</Text>
      </View>
    </View>
  );
}

// ─── HISTORY SCREEN ───────────────────────────────────────
export default function HistoryScreen({ history }) {
  return (
    <View style={styles.container}>
      {history.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Sem Registros</Text>
          <Text style={styles.emptyText}>Inicie uma medição para ver o histórico aqui.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              <SummaryRow history={history} />
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Registros Recentes</Text>
                <Text style={styles.sectionCount}>{history.length} registros</Text>
              </View>
            </>
          }
          renderItem={({ item, index }) => (
            <HistoryCard item={item} index={index} total={history.length} />
          )}
        />
      )}
    </View>
  );
}

// ─── STYLESHEET ───────────────────────────────────────────
const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 8,
    gap: 10,
  },

  // ── SUMMARY ──
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: C.surface,
    borderWidth: 0.5,
    borderColor: C.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  summaryLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: C.muted,
    marginBottom: 6,
  },
  summaryVal: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 24,
  },
  summaryUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5A3A40',
  },
  summarySub: {
    fontSize: 9,
    fontWeight: '600',
    color: C.muted,
    marginTop: 4,
  },

  // ── SECTION HEADER ──
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: C.muted,
  },
  sectionCount: {
    fontSize: 10,
    fontWeight: '700',
    color: C.cyan,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // ── HISTORY ITEM ──
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 0.5,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  itemIndex: {
    fontSize: 10,
    fontWeight: '800',
    color: C.mutedDark,
    width: 20,
    textAlign: 'center',
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  itemDate: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: C.muted,
    marginBottom: 3,
  },
  itemImpact: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 22,
  },

  // ── SAVE BADGE ──
  saveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0A1A10',
    borderWidth: 0.5,
    borderColor: '#00FF8830',
    borderRadius: 100,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  saveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.green,
  },
  saveText: {
    fontSize: 9,
    fontWeight: '700',
    color: C.green,
    letterSpacing: 0.8,
  },

  // ── EMPTY STATE ──
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: C.mutedDark,
    letterSpacing: 1.0,
    textTransform: 'uppercase',
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
    color: C.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
