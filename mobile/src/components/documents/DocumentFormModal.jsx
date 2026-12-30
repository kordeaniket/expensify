import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Switch,
  StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import {
  AppText,
  Input,
  Button,
  Dropdown,
  DatePicker,
  SegmentPills,
  ColorPicker,
  THEME_COLORS,
} from '../common';
import { useThemeMode } from '../../context/ThemeContext';
import { radius } from '../../theme';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

const SCOPE_OPTIONS = [
  { label: 'Personal', key: 'personal' },
  { label: 'Company', key: 'company' },
];

const toIsoDate = (val) => {
  if (!val) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return s;
};

export default function DocumentFormModal({
  visible,
  editing,
  defaultScope = 'personal',
  defaultCompany = '',
  personalTypes = [],
  companyTypes = [],
  companies = [],
  onAddPersonalType,
  onAddCompanyType,
  onAddCompany,
  onSave,
  onClose,
  onWarn,
  saving,
}) {
  const { colors: palette } = useThemeMode();
  const [scope, setScope] = useState(defaultScope);
  const [companyName, setCompanyName] = useState(defaultCompany);
  const [docType, setDocType] = useState('');
  const [title, setTitle] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [issuedBy, setIssuedBy] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState(THEME_COLORS[1]);
  const [isPinned, setIsPinned] = useState(false);

  const [pickedFile, setPickedFile] = useState(null);
  const [existingFileName, setExistingFileName] = useState('');
  const [removeFile, setRemoveFile] = useState(false);
  const [pickingFile, setPickingFile] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setScope(editing.scope || 'personal');
      setCompanyName(editing.companyName || '');
      setDocType(editing.docType || '');
      setTitle(editing.title || '');
      setDocNumber(editing.docNumber || '');
      setHolderName(editing.holderName || '');
      setIssuedBy(editing.issuedBy || '');
      setIssueDate(editing.issueDate || '');
      setExpiryDate(editing.expiryDate || '');
      setFileUrl(editing.fileUrl || '');
      setNotes(editing.notes || '');
      setColor(editing.color || THEME_COLORS[1]);
      setIsPinned(Boolean(editing.isPinned));
      setPickedFile(null);
      setExistingFileName(editing.hasFile ? editing.fileName || 'Attached file' : '');
      setRemoveFile(false);
    } else {
      setScope(defaultScope === 'company' ? 'company' : 'personal');
      setCompanyName(defaultScope === 'company' ? defaultCompany || '' : '');
      setDocType('');
      setTitle('');
      setDocNumber('');
      setHolderName('');
      setIssuedBy('');
      setIssueDate('');
      setExpiryDate('');
      setFileUrl('');
      setNotes('');
      setColor(defaultScope === 'company' ? '#8B5CF6' : '#3B82F6');
      setIsPinned(false);
      setPickedFile(null);
      setExistingFileName('');
      setRemoveFile(false);
    }
  }, [visible, editing, defaultScope, defaultCompany]);

  const activeTypes = scope === 'company'
    ? (Array.isArray(companyTypes) ? companyTypes : [])
    : (Array.isArray(personalTypes) ? personalTypes : []);
  const typeOptions = activeTypes.filter((t) => t?.name).map((t) => ({ label: t.name, value: t.name }));
  const companyOptions = (Array.isArray(companies) ? companies : []).filter(Boolean).map((c) => ({ label: String(c), value: String(c) }));

  const handlePickFile = async () => {
    setPickingFile(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', '*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      if (asset.size && asset.size > MAX_FILE_BYTES) {
        onWarn?.('File Too Large', 'Please pick a file up to 2 MB. For larger files, paste a Google Drive link below.');
        return;
      }
      const base64 = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const approxBytes = asset.size || Math.ceil((base64.length * 3) / 4);
      if (approxBytes > MAX_FILE_BYTES) {
        onWarn?.('File Too Large', 'Please pick a file up to 2 MB. For larger files, paste a Google Drive link below.');
        return;
      }
      setPickedFile({
        fileName: asset.name || 'document',
        fileMimeType: asset.mimeType || 'application/octet-stream',
        fileSize: approxBytes,
        fileData: base64,
      });
      setRemoveFile(false);
    } catch (e) {
      onWarn?.('File Error', e.message || 'Could not read selected file.');
    } finally {
      setPickingFile(false);
    }
  };

  const handleSubmit = () => {
    if (scope === 'company' && !companyName.trim()) {
      onWarn?.('Company Required', 'Please select or add a company name.');
      return;
    }
    if (!docType.trim()) {
      onWarn?.('Document Type Required', 'Please select or add a document type.');
      return;
    }

    const payload = {
      scope,
      companyName: scope === 'company' ? companyName.trim() : '',
      docType: docType.trim(),
      title: title.trim() || docType.trim(),
      docNumber: docNumber.trim(),
      holderName: holderName.trim(),
      issuedBy: issuedBy.trim(),
      issueDate: toIsoDate(issueDate),
      expiryDate: toIsoDate(expiryDate),
      fileUrl: fileUrl.trim(),
      notes: notes.trim(),
      color,
      isPinned,
    };

    if (pickedFile) {
      payload.fileName = pickedFile.fileName;
      payload.fileMimeType = pickedFile.fileMimeType;
      payload.fileSize = pickedFile.fileSize;
      payload.fileData = pickedFile.fileData;
    } else if (removeFile) {
      payload.removeFile = true;
    }

    onSave(payload);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <AppText variant="h2">{editing ? 'Edit Document' : 'Add Document'}</AppText>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
              Document Category
            </AppText>
            <View style={{ marginBottom: 14 }}>
              <SegmentPills
                options={SCOPE_OPTIONS}
                active={scope}
                onChange={(next) => {
                  setScope(next);
                  setDocType('');
                }}
              />
            </View>

            {scope === 'company' ? (
              <Dropdown
                label="Company Name"
                value={companyName}
                options={companyOptions}
                onChange={setCompanyName}
                placeholder="Select or add company"
                searchable
                addLabel="+ Add New Company"
                onAddNew={async (newName) => {
                  await onAddCompany?.(newName);
                  setCompanyName(newName);
                }}
              />
            ) : null}

            <Dropdown
              label="Document Type"
              value={docType}
              options={typeOptions}
              onChange={(val) => {
                setDocType(val);
                if (!title.trim()) setTitle(val);
              }}
              placeholder={
                scope === 'company'
                  ? 'e.g. Experience Letter, Salary Slip'
                  : 'e.g. Aadhaar Card, PAN Card, Passport'
              }
              searchable
              addLabel={scope === 'company' ? '+ Add Company Doc Type' : '+ Add Document Type'}
              onAddNew={async (newName) => {
                if (scope === 'company') {
                  await onAddCompanyType?.(newName);
                } else {
                  await onAddPersonalType?.(newName);
                }
                setDocType(newName);
                if (!title.trim()) setTitle(newName);
              }}
            />

            <Input
              label="Title / Label"
              value={title}
              onChangeText={setTitle}
              placeholder={
                scope === 'company'
                  ? 'e.g. Jan 2026 Salary Slip'
                  : 'e.g. My Aadhaar Card'
              }
            />

            <Input
              label="Document / Reference Number"
              value={docNumber}
              onChangeText={setDocNumber}
              placeholder={
                scope === 'company'
                  ? 'Employee ID / Ref No.'
                  : 'e.g. XXXX-XXXX-XXXX or ABCDE1234F'
              }
            />

            <Input
              label="Holder Name"
              value={holderName}
              onChangeText={setHolderName}
              placeholder="Name printed on document"
            />

            <Input
              label="Issued By / Authority"
              value={issuedBy}
              onChangeText={setIssuedBy}
              placeholder={scope === 'company' ? 'HR / Bank name' : 'UIDAI / Income Tax / RTO'}
            />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <DatePicker
                  label="Issue Date"
                  value={issueDate}
                  onChange={(val) => setIssueDate(toIsoDate(val))}
                  placeholder="Optional"
                />
              </View>
              <View style={{ flex: 1 }}>
                <DatePicker
                  label="Expiry Date"
                  value={expiryDate}
                  onChange={(val) => setExpiryDate(toIsoDate(val))}
                  placeholder="Optional"
                />
              </View>
            </View>

            {/* Attachment section */}
            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
              Attach File (PDF / Image, max 2 MB)
            </AppText>
            <View style={[styles.attachBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              {pickedFile ? (
                <View style={styles.attachRow}>
                  <Ionicons name="document-attach-outline" size={18} color={palette.accentTeal} />
                  <AppText style={[styles.attachName, { color: palette.text }]} numberOfLines={1}>
                    {pickedFile.fileName}
                  </AppText>
                  <Pressable onPress={() => setPickedFile(null)} hitSlop={6}>
                    <Ionicons name="close-circle" size={20} color={palette.danger} />
                  </Pressable>
                </View>
              ) : existingFileName && !removeFile ? (
                <View style={styles.attachRow}>
                  <Ionicons name="document-attach-outline" size={18} color={palette.accentTeal} />
                  <AppText style={[styles.attachName, { color: palette.text }]} numberOfLines={1}>
                    {existingFileName}
                  </AppText>
                  <Pressable onPress={() => setRemoveFile(true)} hitSlop={6}>
                    <Ionicons name="trash-outline" size={18} color={palette.danger} />
                  </Pressable>
                </View>
              ) : (
                <AppText variant="caption" style={{ color: palette.textMuted, marginBottom: 8 }}>
                  No file attached yet. You can attach a PDF/photo or paste a Google Drive link below.
                </AppText>
              )}
              <Button
                title={pickedFile || (existingFileName && !removeFile) ? 'Replace File' : 'Choose PDF / Image'}
                variant="secondary"
                size="sm"
                icon="cloud-upload-outline"
                onPress={handlePickFile}
                loading={pickingFile}
                style={{ marginTop: pickedFile || (existingFileName && !removeFile) ? 8 : 0 }}
              />
            </View>

            <Input
              label="Cloud / Google Drive Link (Optional)"
              value={fileUrl}
              onChangeText={setFileUrl}
              placeholder="https://drive.google.com/..."
              autoCapitalize="none"
              keyboardType="url"
            />

            <Input
              label="Notes / Remarks"
              value={notes}
              onChangeText={setNotes}
              placeholder="Password hint, locker info, comments..."
              multiline
              numberOfLines={3}
              style={{ minHeight: 72, textAlignVertical: 'top' }}
            />

            <AppText variant="caption" style={[styles.label, { color: palette.textMuted }]}>
              Theme Color
            </AppText>
            <ColorPicker value={color} onChange={setColor} />

            <View style={[styles.pinRow, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <View style={{ flex: 1 }}>
                <AppText style={[styles.pinTitle, { color: palette.text }]}>Pin to Top</AppText>
                <AppText variant="caption" style={{ color: palette.textMuted }}>
                  Keep this document easily accessible
                </AppText>
              </View>
              <Switch
                value={isPinned}
                onValueChange={setIsPinned}
                trackColor={{ false: palette.border, true: palette.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.actions}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
              <Button
                title={editing ? 'Save Changes' : 'Save Document'}
                onPress={handleSubmit}
                loading={saving}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  attachBox: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 12,
  },
  attachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  attachName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
  },
  pinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 6,
    marginBottom: 14,
  },
  pinTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
});
