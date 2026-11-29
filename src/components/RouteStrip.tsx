import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors, radii } from '@/theme/tokens';

import { AppText } from './AppText';
import { Card } from './Card';

export interface RouteStripProps {
  from: string;
  to: string;
  /** 0..1 position of "You" along the walk. */
  youAt: number;
  /** 0..1 position of the shop along the walk. */
  shopAt: number;
  shopName: string;
}

const LINE_Y = 30; // y of the route line inside the 40px track
const END_DOT = 10;
const YOU_DOT = 14;
const PIN_W = 22;
const PIN_H = 28;

const pct = (f: number) => `${Math.round(Math.min(1, Math.max(0, f)) * 100)}%` as const;

/** Office ● — You — shop pin — Home, drawn with svg lines (C8). */
export function RouteStrip({ from, to, youAt, shopAt, shopName }: RouteStripProps) {
  const you = pct(youAt);
  const shop = pct(shopAt);

  return (
    <Card level="raised" padding={16}>
      <View style={styles.track}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Line testID="route-walked" x1="0%" y1={LINE_Y} x2={you} y2={LINE_Y} stroke={colors.you} strokeWidth={3} strokeLinecap="round" />
          <Line
            testID="route-ahead"
            x1={you}
            y1={LINE_Y}
            x2="100%"
            y2={LINE_Y}
            stroke={colors.muted}
            strokeWidth={2}
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
        </Svg>
        <View style={[styles.endDot, { left: '0%' }]} />
        <View style={[styles.endDot, { left: '100%' }]} />
        <View testID="route-shop" style={[styles.pin, { left: shop }]}>
          <Svg width={PIN_W} height={PIN_H} viewBox="0 0 22 28">
            <Path d="M11 0C4.9 0 0 4.9 0 11c0 7.7 11 17 11 17s11-9.3 11-17C22 4.9 17.1 0 11 0z" fill={colors.accent} />
            <Circle cx={11} cy={11} r={4} fill={colors.card} />
          </Svg>
        </View>
        <View testID="route-you" style={[styles.you, { left: you }]} />
      </View>
      <View style={styles.labels}>
        <AppText variant="small" style={[styles.label, styles.fromLabel]}>
          {from}
        </AppText>
        <AppText variant="small" color={colors.ink} style={[styles.label, { right: pct(1 - youAt), marginRight: -YOU_DOT / 2 }]}>
          You
        </AppText>
        <AppText variant="small" color={colors.ink} style={[styles.label, { left: shop, marginLeft: -PIN_W / 2 }]}>
          {shopName}
        </AppText>
        <AppText variant="small" style={[styles.label, styles.toLabel]}>
          {to}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  track: { height: 40, marginHorizontal: YOU_DOT / 2 },
  endDot: {
    position: 'absolute',
    top: LINE_Y - END_DOT / 2,
    marginLeft: -END_DOT / 2,
    width: END_DOT,
    height: END_DOT,
    borderRadius: END_DOT / 2,
    backgroundColor: colors.ink,
  },
  you: {
    position: 'absolute',
    top: LINE_Y - YOU_DOT / 2,
    marginLeft: -YOU_DOT / 2,
    width: YOU_DOT,
    height: YOU_DOT,
    borderRadius: radii.pill,
    backgroundColor: colors.you,
    boxShadow: `0px 0px 0px 6px ${colors.youHalo}`,
  },
  pin: { position: 'absolute', top: LINE_Y - PIN_H, marginLeft: -PIN_W / 2, width: PIN_W, height: PIN_H },
  labels: { height: 18, marginTop: 8, marginHorizontal: YOU_DOT / 2 },
  label: { position: 'absolute', top: 0 },
  fromLabel: { left: 0, marginLeft: -YOU_DOT / 2 },
  toLabel: { right: 0, marginRight: -YOU_DOT / 2 },
});
