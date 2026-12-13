import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  G,
  Circle,
  Ellipse,
  Rect,
  Path,
  Line,
  Polygon,
  Text as SvgText,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, radii } from '../theme/theme';

function PetArtwork({ level, mood, colors }) {
  const isBeast = mood === 'beast';
  const isSleeping = mood === 'sleeping';
  const isResting = mood === 'resting';

  // Character body proportions evolve visually from Level 1 to Level 4
  const bodyRx = level === 1 ? 18 : level === 2 ? 22 : level === 3 ? 26 : 30;
  const bodyRy = level === 1 ? 20 : level === 2 ? 22 : level === 3 ? 24 : 25;
  const armWidth = level === 1 ? 7 : level === 2 ? 9 : level === 3 ? 11 : 13;
  const headRadius = level === 4 ? 17 : 16;

  const skinFill = colors.surfaceHighlight;
  const outlineStroke = colors.borderStrong;
  const accent = isBeast ? colors.primary : colors.primary;
  const eyeColor = isBeast ? colors.primary : colors.textPrimary;

  return (
    <Svg width={104} height={104} viewBox="0 0 120 120">
      {/* Level 3 & 4 energy aura (reinforced in Beast mode) */}
      {(level >= 3 || isBeast) ? (
        <G>
          <Circle
            cx="60"
            cy="64"
            r={level === 4 || isBeast ? 52 : 46}
            fill={colors.primarySoft}
            stroke={accent}
            strokeWidth={isBeast ? 2 : 1.2}
            strokeDasharray={level === 4 ? '6 4' : '4 6'}
            opacity={isBeast ? 0.95 : 0.7}
          />
          {level === 4 || isBeast ? (
            <Circle
              cx="60"
              cy="64"
              r="42"
              fill="none"
              stroke={accent}
              strokeWidth="1.2"
              opacity="0.45"
            />
          ) : null}
        </G>
      ) : null}

      {/* Ground shadow */}
      <Ellipse cx="60" cy="108" rx={bodyRx + 10} ry="5" fill={colors.border} opacity="0.55" />

      {/* Level 4 Titan barbell across shoulders */}
      {level === 4 ? (
        <G>
          <Line x1="12" y1="54" x2="108" y2="54" stroke={colors.textSecondary} strokeWidth="3.5" strokeLinecap="round" />
          {/* Left plates */}
          <Rect x="10" y="42" width="6" height="24" rx="2" fill={accent} />
          <Rect x="17" y="45" width="5" height="18" rx="2" fill={colors.textPrimary} />
          {/* Right plates */}
          <Rect x="98" y="45" width="5" height="18" rx="2" fill={colors.textPrimary} />
          <Rect x="104" y="42" width="6" height="24" rx="2" fill={accent} />
        </G>
      ) : null}

      {/* Legs */}
      <Rect x="47" y="88" width="9" height="16" rx="4.5" fill={skinFill} stroke={outlineStroke} strokeWidth="1.5" />
      <Rect x="64" y="88" width="9" height="16" rx="4.5" fill={skinFill} stroke={outlineStroke} strokeWidth="1.5" />

      {/* Torso (grows wider & stronger by level) */}
      <Ellipse
        cx="60"
        cy="74"
        rx={bodyRx}
        ry={bodyRy}
        fill={skinFill}
        stroke={isBeast ? accent : outlineStroke}
        strokeWidth={isBeast ? 2 : 1.5}
      />

      {/* Athletic tank top / chest emblem */}
      <Path
        d={`M ${60 - bodyRx + 6} 62 Q 60 70 ${60 + bodyRx - 6} 62 L ${60 + bodyRx - 9} 90 Q 60 94 ${60 - bodyRx + 9} 90 Z`}
        fill={colors.surface}
        opacity="0.92"
      />
      <Polygon
        points="60,68 65,78 55,78"
        fill={accent}
        opacity={level >= 2 ? 0.95 : 0.65}
      />

      {/* Arms */}
      <Rect
        x={60 - bodyRx - armWidth + 4}
        y="58"
        width={armWidth}
        height="24"
        rx={armWidth / 2}
        fill={skinFill}
        stroke={outlineStroke}
        strokeWidth="1.5"
      />
      <Rect
        x={60 + bodyRx - 4}
        y="58"
        width={armWidth}
        height="24"
        rx={armWidth / 2}
        fill={skinFill}
        stroke={outlineStroke}
        strokeWidth="1.5"
      />

      {/* Level 3+ Wristbands */}
      {level >= 3 ? (
        <G>
          <Rect
            x={60 - bodyRx - armWidth + 4}
            y="74"
            width={armWidth}
            height="4"
            rx="1.5"
            fill={accent}
          />
          <Rect
            x={60 + bodyRx - 4}
            y="74"
            width={armWidth}
            height="4"
            rx="1.5"
            fill={accent}
          />
        </G>
      ) : null}

      {/* Dumbbells for Levels 1-3 */}
      {level === 1 ? (
        <G>
          <Line x1="80" y1="80" x2="94" y2="80" stroke={colors.textSecondary} strokeWidth="2.5" />
          <Rect x="78" y="75" width="4" height="10" rx="1.5" fill={accent} />
          <Rect x="92" y="75" width="4" height="10" rx="1.5" fill={accent} />
        </G>
      ) : null}

      {level === 2 || level === 3 ? (
        <G>
          {/* Left dumbbell */}
          <Line x1="16" y1="82" x2="34" y2="82" stroke={colors.textSecondary} strokeWidth="3" />
          <Rect x="14" y="75" width="5" height="14" rx="2" fill={accent} />
          <Rect x="31" y="75" width="5" height="14" rx="2" fill={accent} />
          {/* Right dumbbell */}
          <Line x1="86" y1="82" x2="104" y2="82" stroke={colors.textSecondary} strokeWidth="3" />
          <Rect x="84" y="75" width="5" height="14" rx="2" fill={accent} />
          <Rect x="101" y="75" width="5" height="14" rx="2" fill={accent} />
        </G>
      ) : null}

      {/* Head */}
      <Circle
        cx="60"
        cy="38"
        r={headRadius}
        fill={skinFill}
        stroke={isBeast ? accent : outlineStroke}
        strokeWidth={isBeast ? 2 : 1.5}
      />

      {/* Level 2+ Sport Headband */}
      {level >= 2 ? (
        <G>
          <Rect x="44" y="28" width="32" height="5.5" rx="2.75" fill={accent} />
          <Polygon points="76,30 85,27 83,34" fill={accent} />
        </G>
      ) : null}

      {/* Level 4 Titan Crown */}
      {level === 4 ? (
        <Polygon
          points="48,22 52,12 60,18 68,12 72,22"
          fill={accent}
          stroke={colors.onPrimary}
          strokeWidth="1"
        />
      ) : null}

      {/* Facial Expressions by mood */}
      {isSleeping ? (
        <G>
          <Path d="M 50 38 Q 54 41 57 38" stroke={colors.textSecondary} strokeWidth="2" fill="none" strokeLinecap="round" />
          <Path d="M 63 38 Q 66 41 70 38" stroke={colors.textSecondary} strokeWidth="2" fill="none" strokeLinecap="round" />
          <Circle cx="60" cy="45" r="2.2" fill={colors.textMuted} />
          <SvgText x="82" y="24" fill={colors.textMuted} fontSize="11" fontWeight="700">
            Zzz
          </SvgText>
        </G>
      ) : isBeast ? (
        <G>
          {/* Fierce slanted brows + glowing eyes */}
          <Line x1="49" y1="34" x2="57" y2="37" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <Line x1="71" y1="34" x2="63" y2="37" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="54" cy="39" r="2.4" fill={eyeColor} />
          <Circle cx="66" cy="39" r="2.4" fill={eyeColor} />
          <Path d="M 52 46 Q 60 52 68 46" stroke={accent} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Energy sparks */}
          <Polygon points="22,22 25,14 27,20 32,19 26,28 24,22" fill={accent} />
          <Polygon points="96,24 99,16 101,22 106,21 100,30 98,24" fill={accent} />
        </G>
      ) : isResting ? (
        <G>
          <Circle cx="54" cy="38" r="2.2" fill={eyeColor} />
          <Circle cx="66" cy="38" r="2.2" fill={eyeColor} />
          <Line x1="55" y1="46" x2="65" y2="46" stroke={colors.textSecondary} strokeWidth="2" strokeLinecap="round" />
        </G>
      ) : (
        <G>
          {/* Active / Welcome bright eyes + motivated smile */}
          <Circle cx="54" cy="38" r="2.4" fill={eyeColor} />
          <Circle cx="66" cy="38" r="2.4" fill={eyeColor} />
          <Path d="M 53 45 Q 60 50 67 45" stroke={colors.textPrimary} strokeWidth="2" fill="none" strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
}

export default function GymPetCard({ pet }) {
  const { colors, typography } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);

  const safePet = pet || {
    level: 1,
    levelTitle: 'Principiante',
    totalSessions: 0,
    isMaxLevel: false,
    progressPercent: 0,
    progressLabel: '0 / 5 entrenamientos para Intermedio',
    mood: 'welcome',
    moodLabel: 'Listo para empezar',
    activeDaysLast7: 0,
    phrase: '¡Bienvenido! Registra tu primer entrenamiento para despertar a tu compañero de gym.',
  };

  const isBeast = safePet.mood === 'beast';
  const isSleeping = safePet.mood === 'sleeping';
  const moodIcon = isBeast
    ? 'flame'
    : isSleeping
      ? 'moon-outline'
      : safePet.mood === 'resting'
        ? 'time-outline'
        : 'sparkles-outline';

  const clampedProgress = Number.isFinite(safePet.progressPercent)
    ? Math.max(0, Math.min(100, safePet.progressPercent))
    : 0;

  return (
    <View style={[styles.card, isBeast && styles.cardBeast]}>
      <View style={styles.topRow}>
        <View style={[styles.avatarBox, isBeast && styles.avatarBoxBeast]}>
          <PetArtwork level={safePet.level} mood={safePet.mood} colors={colors} />
        </View>

        <View style={styles.infoColumn}>
          <View style={styles.badgesRow}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>
                Nv. {safePet.level} · {safePet.levelTitle}
              </Text>
            </View>

            <View
              style={[
                styles.moodPill,
                isBeast && styles.moodPillBeast,
                isSleeping && styles.moodPillSleeping,
              ]}
            >
              <Ionicons
                name={moodIcon}
                size={12}
                color={
                  isBeast
                    ? colors.onPrimary
                    : isSleeping
                      ? colors.textMuted
                      : colors.primary
                }
              />
              <Text
                style={[
                  styles.moodPillText,
                  isBeast && styles.moodPillTextBeast,
                  isSleeping && styles.moodPillTextSleeping,
                ]}
              >
                {safePet.moodLabel}
              </Text>
            </View>
          </View>

          <Text style={styles.phrase}>{safePet.phrase}</Text>

          <View style={styles.streakRow}>
            <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
            <Text style={styles.streakText}>
              Semana: {safePet.activeDaysLast7}{' '}
              {safePet.activeDaysLast7 === 1 ? 'día' : 'días'} · Total: {safePet.totalSessions}{' '}
              {safePet.totalSessions === 1 ? 'sesión' : 'sesiones'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>{safePet.progressLabel}</Text>
          <Text style={styles.progressPercent}>{clampedProgress}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${clampedProgress}%` }]} />
        </View>
      </View>
    </View>
  );
}

function createStyles(colors, typography) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    cardBeast: {
      borderColor: colors.primary,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      marginBottom: spacing.md,
    },
    avatarBox: {
      width: 104,
      height: 104,
      borderRadius: radii.lg,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarBoxBeast: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    infoColumn: {
      flex: 1,
    },
    badgesRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.xs,
      marginBottom: spacing.xs,
    },
    levelBadge: {
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: radii.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
    },
    levelBadgeText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: '700',
    },
    moodPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.primarySoft,
      borderRadius: radii.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
    },
    moodPillBeast: {
      backgroundColor: colors.primary,
    },
    moodPillSleeping: {
      backgroundColor: colors.surfaceElevated,
    },
    moodPillText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: '700',
    },
    moodPillTextBeast: {
      color: colors.onPrimary,
    },
    moodPillTextSleeping: {
      color: colors.textMuted,
    },
    phrase: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: spacing.xs,
    },
    streakRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    streakText: {
      ...typography.caption,
      fontSize: 12,
    },
    progressSection: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: spacing.sm,
    },
    progressHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 6,
      gap: spacing.sm,
    },
    progressLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
      flex: 1,
    },
    progressPercent: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
    },
    progressTrack: {
      height: 8,
      borderRadius: radii.full,
      backgroundColor: colors.surfaceElevated,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: radii.full,
      backgroundColor: colors.primary,
    },
  });
}
