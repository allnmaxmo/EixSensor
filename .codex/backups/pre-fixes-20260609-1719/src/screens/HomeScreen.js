import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop } from 'react-native-svg';

// ─── TOKENS ───────────────────────────────────────────────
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
  cyanBg:    '#0F2A2E',
  roseBg:    '#130A0C',
  amberBg:   '#110F05',
};

// ─── GAUGE SVG ────────────────────────────────────────────
function GaugeArc({ peakForce }) {
  const maxG = 4;
  const ratio = Math.min(peakForce / maxG, 1);
  const arcLen = 251;
  const offset = arcLen - ratio * arcLen;

  return (
    <Svg width={200} height={110} viewBox="0 0 200 110">
      <Defs>
        <LinearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%"   stopColor={C.cyan} />
          <Stop offset="60%"  stopColor={C.amber} />
          <Stop offset="100%" stopColor={C.rose} />
        </LinearGradient>
      </Defs>
      {/* Track */}
      <Path d="M 20 100 A 80 80 0 0 1 180 100"
        fill="none" stroke="#16161F" strokeWidth={8} strokeLinecap="round" />
      {/* Fill */}
      <Path d="M 20 100 A 80 80 0 0 1 180 100"
        fill="none" stroke="url(#arcGrad)" strokeWidth={8} strokeLinecap="round"
        strokeDasharray={arcLen} strokeDashoffset={offset + (arcLen - arcLen * ratio)} />
      {/* Ticks */}
      <Line x1={20}  y1={100} x2={26}  y2={94} stroke={C.mutedDark} strokeWidth={1.5} />
      <Line x1={100} y1={20}  x2={100} y2={28} stroke={C.mutedDark} strokeWidth={1.5} />
      <Line x1={180} y1={100} x2={174} y2={94} stroke={C.mutedDark} strokeWidth={1.5} />
    </Svg>
  );
}

// ─── AXIS BAR ─────────────────────────────────────────────
function AxisBar({ label, value, color, bgColor }) {
  const max = 2;
  const pct = Math.min(Math.abs(value) / max, 1) * 43; // max 43% de cada lado
  const isNeg = value < 0;

  return (
    <View style={styles.axisItem}>
      <Text style={[styles.axisName, { color }]}>Eixo {label}</Text>
      <View style={styles.axisBarBg}>
        <View style={styles.axisCenter} />
        <View style={[
          styles.axisBarFill,
          { backgroundColor: color, width: `${pct}%` },
          isNeg ? { right: '50%' } : { left: '50%' },
        ]} />
      </View>
      <Text style={[styles.axisVal, { color }]}>
        {value >= 0 ? '+' : ''}{value.toFixed(2)}
      </Text>
    </View>
  );
}

// ─── HOME SCREEN ──────────────────────────────────────────
export default function HomeScreen({ reading, subscription, peakForce, dominant, subscribe, unsubscribe, navigation }) {
  const isActive = !!subscription;

  return (
    <View style={styles.container}>

      {/* STATUS BADGE */}
      <View style={[styles.statusBadge, isActive && styles.statusBadgeActive]}>
        <View style={[styles.statusDot, isActive && styles.statusDotActive]} />
        <Text style={[styles.statusText, isActive && styles.statusTextActive]}>
          {isActive ? 'Sensor Ativo' : 'Sensor Parado'}
        </Text>
      </View>

      {/* GAUGE */}
      <View style={styles.gaugeWrap}>
        <Text style={styles.gaugeLabel}>Impacto Máximo Atual</Text>
        <GaugeArc peakForce={peakForce} />
        <Text style={styles.gaugeValue}>
          {peakForce.toFixed(2)}{' '}
          <Text style={styles.gaugeUnit}>G</Text>
        </Text>
      </View>

      {/* DIVIDER */}
      <View style={styles.divider} />

      {/* AXIS BARS */}
      <View style={styles.axisSection}>
        <Text style={styles.axisSectionLabel}>Leitura dos Eixos</Text>
        <AxisBar label="X" value={reading.x} color={C.cyan}  bgColor={C.cyanBg} />
        <AxisBar label="Y" value={reading.y} color={C.rose}  bgColor={C.roseBg} />
        <AxisBar label="Z" value={reading.z} color={C.amber} bgColor={C.amberBg} />
      </View>

      {/* INFO CARD */}
      <View style={styles.infoCard}>
        <View>
          <Text style={styles.infoCardLabel}>Maior Inclinação</Text>
          <Text style={[styles.infoCardValue, { color: dominant.color }]}>
            Eixo {dominant.name}
          </Text>
        </View>
        <View style={styles.infoCardIcon}>
          <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
            <Path
              d="M 10 3 L 10 17 M 6 7 L 10 3 L 14 7"
              stroke={C.amber}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      </View>

      {/* BUTTONS */}
      <View style={styles.btnGroup}>
        <TouchableOpacity
          style={isActive ? styles.btnDanger : styles.btnPrimary}
          onPress={isActive ? unsubscribe : subscribe}
          activeOpacity={0.85}
        >
          <Text style={isActive ? styles.btnDangerText : styles.btnPrimaryText}>
            {isActive ? 'Parar e Salvar' : 'Iniciar Novo'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => navigation.navigate('Histórico')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnSecondaryText}>Ver Histórico</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

// ─── STYLESHEET ───────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },

  // STATUS BADGE
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.surfaceAlt,
    borderWidth: 0.5,
    borderColor: '#2A1A1F',
    borderRadius: 100,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  statusBadgeActive: {
    borderColor: '#0A2E1A',
    backgroundColor: '#0A120F',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.rose,
  },
  statusDotActive: {
    backgroundColor: C.green,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: C.rose,
  },
  statusTextActive: {
    color: C.green,
  },

  // GAUGE
  gaugeWrap: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 4,
  },
  gaugeLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: C.muted,
    marginBottom: 12,
  },
  gaugeValue: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: C.text,
    marginTop: -8,
    lineHeight: 52,
  },
  gaugeUnit: {
    fontSize: 18,
    fontWeight: '500',
    color: '#5A5A7A',
  },

  // DIVIDER
  divider: {
    height: 0.5,
    backgroundColor: C.borderSub,
    alignSelf: 'stretch',
    marginVertical: 16,
  },

  // AXIS BARS
  axisSection: {
    alignSelf: 'stretch',
    marginBottom: 4,
  },
  axisSectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: C.muted,
    marginBottom: 14,
    textAlign: 'center',
  },
  axisItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  axisName: {
    fontSize: 11,
    fontWeight: '700',
    width: 44,
  },
  axisBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#16161F',
    borderRadius: 100,
    position: 'relative',
    overflow: 'hidden',
  },
  axisCenter: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: C.mutedDark,
    zIndex: 1,
  },
  axisBarFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 100,
  },
  axisVal: {
    fontSize: 11,
    fontWeight: '700',
    width: 48,
    textAlign: 'right',
  },

  // INFO CARD
  infoCard: {
    alignSelf: 'stretch',
    backgroundColor: C.surface,
    borderWidth: 0.5,
    borderColor: C.border,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 4,
  },
  infoCardLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: C.muted,
    marginBottom: 4,
  },
  infoCardValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  infoCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1A1A0A',
    borderWidth: 0.5,
    borderColor: '#3A3010',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // BUTTONS
  btnGroup: {
    alignSelf: 'stretch',
    gap: 12,
  },
  btnPrimary: {
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: C.cyan,
    alignItems: 'center',
  },
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.0,
    textTransform: 'uppercase',
    color: '#000000',
  },
  btnDanger: {
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: C.rose,
    alignItems: 'center',
  },
  btnDangerText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.0,
    textTransform: 'uppercase',
    color: '#000000',
  },
  btnSecondary: {
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: C.amber,
    alignItems: 'center',
  },
  btnSecondaryText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.0,
    textTransform: 'uppercase',
    color: C.amber,
  },
});
