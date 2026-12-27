import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { radius } from '../../theme';

function formatBytes(bytes = 0) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getExpiryStatus(expiryDate) {
  if (!expiryDate) return null;
  const exp = new Date(expiryDate);
  if (Number.isNaN(exp.getTime())) return null;
  const now = new Date();
  const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Expired', tone: 'danger' };
  if (diffDays <= 60) return { label: `Exp in ${diffDays}d`, tone: 'warning' };
  return null;
}

export default function DocumentCard({
  item,
  onCopyNumber,
  onOpenFile,
  onOpenLink,
  onTogglePin,
  onEdit,
  onDelete,
}) {
  const { colors: palette } = useThemeMode();
  const accent = item.color || (item.scope === 'company' ? palette.accentPurple : palette.primary);
  const expiryStatus = getExpiryStatus(item.expiryDate);

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />

      <View style={styles.body}>
        {/* Top Row: Icon + Title + Pin/Actions */}
        <View style={styles.topRow}>
          <View style={[styles.iconBox, { backgroundColor: `${accent}1A`, borderColor: `${accent}33` }]}>
            <Ionicons
              name={item.scope === 'company' ? 'briefcase-outline' : 'document-text-outline'}
              size={20}
              color={accent}
            />
          </View>

          <View style={styles.titleCol}>
            <AppText style={[styles.title, { color: palette.text }]} numberOfLines={1}>
              {item.title || item.docType}
            </AppText>
            <View style={styles.badgeRow}>
              <View style={[styles.typeBadge, { backgroundColor: `${accent}18` }]}>
                <AppText variant="caption" style={[styles.typeBadgeText, { color: accent }]} numberOfLines={1}>
                  {item.docType}
                </AppText>
              </View>
              {item.scope === 'company' && item.companyName ? (
                <View style={[styles.companyBadge, { backgroundColor: palette.surfaceAlt }]}>
                  <Ionicons name="business-outline" size={10} color={palette.textMuted} />
                  <AppText variant="caption" style={[styles.companyBadgeText, { color: palette.textMuted }]} numberOfLines={1}>
                    {item.companyName}
                  </AppText>
                </View>
              ) : null}
              {expiryStatus ? (
                <View
                  style={[
                    styles.expiryBadge,
                    {
                      backgroundColor:
                        expiryStatus.tone === 'danger' ? 'rgba(225,29,72,0.14)' : 'rgba(217,155,6,0.16)',
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    style={{
                      fontSize: 10,
                      fontWeight: '700',
                      color: expiryStatus.tone === 'danger' ? palette.danger : palette.primary,
                    }}
                  >
                    {expiryStatus.label}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          <Pressable onPress={() => onTogglePin(item)} hitSlop={8} style={styles.pinBtn}>
            <Ionicons
              name={item.isPinned ? 'pin' : 'pin-outline'}
              size={18}
              color={item.isPinned ? palette.primary : palette.textMuted}
            />
          </Pressable>
        </View>

        {/* Document Number Row */}
        {item.docNumber ? (
          <View style={[styles.numberBox, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" style={[styles.numberLabel, { color: palette.textMuted }]}>
                DOC / ID NO.
              </AppText>
              <AppText style={[styles.numberValue, { color: palette.text }]} numberOfLines={1}>
                {item.docNumber}
              </AppText>
            </View>
            <Pressable
              onPress={() => onCopyNumber(item.docNumber)}
              hitSlop={6}
              style={[styles.copyBtn, { backgroundColor: `${palette.primary}1C` }]}
            >
              <Ionicons name="copy-outline" size={14} color={palette.primary} />
              <AppText variant="caption" style={[styles.copyText, { color: palette.primary }]}>
                Copy
              </AppText>
            </Pressable>
          </View>
        ) : null}

        {/* Meta Row */}
        {(item.holderName || item.issuedBy || item.issueDate || item.expiryDate) ? (
          <View style={styles.metaWrap}>
            {item.holderName ? (
              <AppText variant="caption" style={{ color: palette.textMuted }} numberOfLines={1}>
                Holder: <AppText variant="caption" style={{ color: palette.text, fontWeight: '600' }}>{item.holderName}</AppText>
              </AppText>
            ) : null}
            {item.issuedBy ? (
              <AppText variant="caption" style={{ color: palette.textMuted }} numberOfLines={1}>
                Issued by: <AppText variant="caption" style={{ color: palette.text, fontWeight: '600' }}>{item.issuedBy}</AppText>
              </AppText>
            ) : null}
            {(item.issueDate || item.expiryDate) ? (
              <View style={styles.dateRow}>
                {item.issueDate ? (
                  <AppText variant="caption" style={{ color: palette.textMuted }}>
                    Issued: <AppText variant="caption" style={{ color: palette.text, fontWeight: '600' }}>{item.issueDate}</AppText>
                  </AppText>
                ) : null}
                {item.expiryDate ? (
                  <AppText variant="caption" style={{ color: palette.textMuted }}>
                    Exp: <AppText variant="caption" style={{ color: palette.text, fontWeight: '600' }}>{item.expiryDate}</AppText>
                  </AppText>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}

        {item.notes ? (
          <AppText variant="caption" style={[styles.notes, { color: palette.textMuted }]} numberOfLines={2}>
            {item.notes}
          </AppText>
        ) : null}

        {/* Footer Actions */}
        <View style={[styles.footer, { borderTopColor: palette.border }]}>
          <View style={styles.footerLeft}>
            {item.hasFile ? (
              <Pressable
                onPress={() => onOpenFile(item)}
                style={[styles.fileChip, { backgroundColor: `${palette.accentTeal}1A` }]}
              >
                <Ionicons name="attach-outline" size={14} color={palette.accentTeal} />
                <AppText variant="caption" style={[styles.fileChipText, { color: palette.accentTeal }]} numberOfLines={1}>
                  {item.fileName ? item.fileName : 'Open File'}
                  {item.fileSize ? ` (${formatBytes(item.fileSize)})` : ''}
                </AppText>
              </Pressable>
            ) : null}
            {item.fileUrl ? (
              <Pressable
                onPress={() => onOpenLink(item.fileUrl)}
                style={[styles.fileChip, { backgroundColor: `${palette.accentPurple}1A` }]}
              >
                <Ionicons name="link-outline" size={14} color={palette.accentPurple} />
                <AppText variant="caption" style={[styles.fileChipText, { color: palette.accentPurple }]}>
                  Open Link
                </AppText>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.footerRight}>
            <Pressable onPress={() => onEdit(item)} hitSlop={6} style={styles.iconAction}>
              <Ionicons name="create-outline" size={18} color={palette.textMuted} />
            </Pressable>
            <Pressable onPress={() => onDelete(item)} hitSlop={6} style={styles.iconAction}>
              <Ionicons name="trash-outline" size={18} color={palette.danger} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  accentBar: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: 13,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  typeBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  companyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    maxWidth: 140,
  },
  companyBadgeText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  expiryBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  pinBtn: {
    padding: 4,
  },
  numberBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10,
    gap: 8,
  },
  numberLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  numberValue: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 1,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  copyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaWrap: {
    marginTop: 9,
    gap: 3,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  notes: {
    marginTop: 7,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 9,
    gap: 8,
  },
  footerLeft: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    maxWidth: 190,
  },
  fileChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconAction: {
    padding: 5,
  },
});
