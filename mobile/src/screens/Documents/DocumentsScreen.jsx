import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  TextInput,
  Linking,
  StyleSheet,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ScreenContainer from '../../components/layout/ScreenContainer';
import {
  Header,
  AppText,
  SegmentPills,
  AlertDialog,
  Loader,
  Button,
} from '../../components/common';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentFormModal from '../../components/documents/DocumentFormModal';
import useFetch from '../../hooks/useFetch';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useThemeMode } from '../../context/ThemeContext';
import {
  getDocuments,
  getDocumentSummary,
  getDocumentFile,
  createDocument,
  updateDocument,
  togglePinDocument,
  deleteDocument,
} from '../../services/documentService';
import { getMasters, createMaster } from '../../services/masterService';
import { radius } from '../../theme';

const SCOPE_TABS = [
  { label: 'All', key: 'all' },
  { label: 'Personal', key: 'personal' },
  { label: 'Company', key: 'company' },
];

export default function DocumentsScreen({ navigation }) {
  const scrollRef = useScrollToTop();
  const { colors: palette, isDark } = useThemeMode();

  const [scopeTab, setScopeTab] = useState('all');
  const [selectedCompany, setSelectedCompany] = useState('All');
  const [search, setSearch] = useState('');

  const { data: docs, loading, reload: reloadDocs } = useFetch(
    () =>
      getDocuments({
        scope: scopeTab,
        companyName: scopeTab === 'company' ? selectedCompany : undefined,
        search: search.trim() || undefined,
      }),
    [scopeTab, selectedCompany, search]
  );

  const { data: summary, reload: reloadSummary } = useFetch(() => getDocumentSummary(), []);
  const { data: personalTypes, reload: reloadPersonalTypes } = useFetch(
    () => getMasters({ group: 'document_type' }),
    []
  );
  const { data: companyTypes, reload: reloadCompanyTypes } = useFetch(
    () => getMasters({ group: 'company_doc_type' }),
    []
  );
  const { data: companyMasters, reload: reloadCompanyMasters } = useFetch(
    () => getMasters({ group: 'company_name' }),
    []
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [defaultModalScope, setDefaultModalScope] = useState('personal');
  const [defaultModalCompany, setDefaultModalCompany] = useState('');
  const [saving, setSaving] = useState(false);
  const [openingFile, setOpeningFile] = useState(false);
  const [alertState, setAlertState] = useState({ visible: false });

  const safeCompanyMasters = Array.isArray(companyMasters) ? companyMasters : [];
  const safePersonalTypes = Array.isArray(personalTypes) ? personalTypes : [];
  const safeCompanyTypes = Array.isArray(companyTypes) ? companyTypes : [];
  const safeSummary = summary && typeof summary === 'object' ? summary : {};
  const safeSummaryCompanies = Array.isArray(safeSummary.companies) ? safeSummary.companies : [];

  const allCompanies = useMemo(() => {
    const set = new Set();
    safeCompanyMasters.forEach((c) => c?.name && set.add(String(c.name)));
    safeSummaryCompanies.forEach((c) => c && set.add(String(c)));
    return Array.from(set).sort((a, b) => String(a).localeCompare(String(b)));
  }, [safeCompanyMasters, safeSummaryCompanies]);

  const reloadAll = () => {
    reloadDocs();
    reloadSummary();
  };

  const openCreate = (presetScope, presetCompany = '') => {
    setEditing(null);
    setDefaultModalScope(presetScope || (scopeTab === 'company' ? 'company' : 'personal'));
    setDefaultModalCompany(presetCompany || (scopeTab === 'company' && selectedCompany !== 'All' ? selectedCompany : ''));
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setModalVisible(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await updateDocument(editing._id, payload);
      } else {
        await createDocument(payload);
      }
      setModalVisible(false);
      reloadAll();
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Save Failed',
        message: e.response?.data?.message || e.message || 'Could not save document.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    setAlertState({
      visible: true,
      type: 'danger',
      title: 'Delete Document',
      message: `Delete "${item.title || item.docType}"?`,
      cancelText: 'Cancel',
      confirmText: 'Delete',
      onCancel: () => setAlertState({ visible: false }),
      onConfirm: async () => {
        setAlertState({ visible: false });
        try {
          await deleteDocument(item._id);
          reloadAll();
        } catch (e) {
          setAlertState({
            visible: true,
            type: 'danger',
            title: 'Delete Failed',
            message: e.response?.data?.message || 'Could not delete document.',
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          });
        }
      },
    });
  };

  const handleTogglePin = async (item) => {
    try {
      await togglePinDocument(item._id);
      reloadAll();
    } catch (_) {}
  };

  const handleCopyNumber = async (num) => {
    await Clipboard.setStringAsync(String(num));
    setAlertState({
      visible: true,
      type: 'success',
      icon: 'copy-outline',
      title: 'Copied',
      message: `"${num}" copied to clipboard.`,
      confirmText: 'OK',
      onConfirm: () => setAlertState({ visible: false }),
    });
  };

  const handleOpenFile = async (item) => {
    setOpeningFile(true);
    try {
      const file = await getDocumentFile(item._id);
      const safeName = (file.fileName || `${item.docType}.bin`).replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileUri = `${FileSystem.cacheDirectory}${safeName}`;
      await FileSystem.writeAsStringAsync(fileUri, file.fileData, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        throw new Error('File sharing/viewing is not available on this device.');
      }
      await Sharing.shareAsync(fileUri, {
        mimeType: file.fileMimeType || 'application/octet-stream',
        dialogTitle: item.title || item.docType,
      });
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'danger',
        title: 'Open File Failed',
        message: e.response?.data?.message || e.message || 'Could not open attachment.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    } finally {
      setOpeningFile(false);
    }
  };

  const handleOpenLink = async (url) => {
    try {
      const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      await Linking.openURL(normalized);
    } catch (e) {
      setAlertState({
        visible: true,
        type: 'warning',
        title: 'Invalid Link',
        message: 'Could not open the saved document link.',
        confirmText: 'OK',
        onConfirm: () => setAlertState({ visible: false }),
      });
    }
  };

  const handleAddPersonalType = async (name) => {
    await createMaster({ group: 'document_type', name, color: '#3B82F6' });
    reloadPersonalTypes();
  };

  const handleAddCompanyType = async (name) => {
    await createMaster({ group: 'company_doc_type', name, color: '#8B5CF6' });
    reloadCompanyTypes();
  };

  const handleAddCompany = async (name) => {
    await createMaster({ group: 'company_name', name, color: '#16C5D8' });
    reloadCompanyMasters();
  };

  const docList = Array.isArray(docs) ? docs : [];
  const personalDocs = docList.filter((d) => d && d.scope !== 'company');
  const companyGroups = useMemo(() => {
    const map = {};
    docList
      .filter((d) => d && d.scope === 'company')
      .forEach((d) => {
        const key = d.companyName || 'Other Company';
        if (!map[key]) map[key] = [];
        map[key].push(d);
      });
    return Object.entries(map).sort(([a], [b]) => String(a).localeCompare(String(b)));
  }, [docList]);

  return (
    <ScreenContainer>
      <Header
        title="Documents Vault"
        onLeft={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        rightIcon="add-circle-outline"
        onRight={() => openCreate()}
      />

      <View style={{ paddingHorizontal: 16 }}>
        {/* Summary Hero Card */}
        <LinearGradient
          colors={isDark ? ['#1E1B3A', '#171C30'] : ['#EEF2FF', '#FFFFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.heroCard,
            { borderColor: isDark ? 'rgba(139, 92, 246, 0.28)' : 'rgba(99, 102, 241, 0.18)' },
          ]}
        >
          <View style={styles.heroTop}>
            <View style={styles.heroTitleRow}>
              <View style={[styles.heroIconPill, { backgroundColor: `${palette.accentPurple}1C` }]}>
                <Ionicons name="folder-outline" size={16} color={palette.accentPurple} />
              </View>
              <View>
                <AppText variant="caption" style={[styles.heroLabel, { color: palette.textMuted }]}>
                  DOCUMENTS VAULT
                </AppText>
                <AppText style={[styles.heroTotal, { color: palette.text }]}>
                  {summary?.totalDocs || 0} {(summary?.totalDocs || 0) === 1 ? 'Document' : 'Documents'}
                </AppText>
              </View>
            </View>

            <View style={[styles.compPill, { backgroundColor: `${palette.success}1A` }]}>
              <Ionicons name="business-outline" size={12} color={palette.success} />
              <AppText variant="caption" style={{ color: palette.success, fontWeight: '800', fontSize: 11 }}>
                {allCompanies.length} {allCompanies.length === 1 ? 'company' : 'companies'}
              </AppText>
            </View>
          </View>

          <View
            style={[
              styles.heroDivider,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
            ]}
          />

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatCell}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>PERSONAL</AppText>
              <AppText style={[styles.heroStatNum, { color: palette.accentTeal }]}>
                {summary?.personalCount || 0}
              </AppText>
            </View>
            <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
            <View style={styles.heroStatCell}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>COMPANY</AppText>
              <AppText style={[styles.heroStatNum, { color: palette.accentPurple }]}>
                {summary?.companyCount || 0}
              </AppText>
            </View>
            <View style={[styles.heroSep, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' }]} />
            <View style={styles.heroStatCell}>
              <AppText variant="caption" style={{ color: palette.textMuted, fontSize: 10 }}>PINNED</AppText>
              <AppText style={[styles.heroStatNum, { color: palette.primary }]}>
                {summary?.pinnedCount || 0}
              </AppText>
            </View>
          </View>
        </LinearGradient>

        {/* Scope Filter */}
        <View style={{ marginBottom: 12 }}>
          <SegmentPills
            options={SCOPE_TABS}
            active={scopeTab}
            onChange={(val) => {
              setScopeTab(val);
              if (val !== 'company') setSelectedCompany('All');
            }}
          />
        </View>

        {/* Search */}
        <View style={[styles.searchBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Ionicons name="search-outline" size={18} color={palette.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search Aadhaar, PAN, salary slip, company..."
            placeholderTextColor={palette.textMuted}
            style={[styles.searchInput, { color: palette.text }]}
          />
          {search ? (
            <Pressable onPress={() => setSearch('')} hitSlop={6}>
              <Ionicons name="close-circle" size={18} color={palette.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Company Filter Chips */}
        {scopeTab === 'company' && allCompanies.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.companyChips}
          >
            {['All', ...allCompanies].map((comp) => {
              const active = selectedCompany === comp;
              return (
                <Pressable
                  key={comp}
                  onPress={() => setSelectedCompany(comp)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? palette.primary : palette.surface,
                      borderColor: active ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <AppText
                    variant="caption"
                    style={{
                      color: active ? '#FFFFFF' : palette.text,
                      fontWeight: active ? '700' : '600',
                    }}
                  >
                    {comp}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* List Content */}
        {loading && docList.length === 0 ? (
          <Loader text="Loading documents..." />
        ) : docList.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <Ionicons name="folder-open-outline" size={44} color={palette.textMuted} />
            <AppText style={[styles.emptyTitle, { color: palette.text }]}>
              No documents saved yet
            </AppText>
            <AppText variant="caption" style={[styles.emptySub, { color: palette.textMuted }]}>
              Store Aadhaar, PAN, License, Passport, or company-wise Experience Letters, Salary Slips & Bank Statements.
            </AppText>
            <Button
              title={scopeTab === 'company' ? 'Add Company Document' : 'Add First Document'}
              icon="add-outline"
              onPress={() => openCreate(scopeTab === 'company' ? 'company' : 'personal')}
              style={{ marginTop: 14 }}
            />
          </View>
        ) : (
          <>
            {/* Personal Section */}
            {(scopeTab === 'all' || scopeTab === 'personal') && personalDocs.length > 0 ? (
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionTitleRow}>
                    <Ionicons name="person-outline" size={16} color={palette.accentTeal} />
                    <AppText style={[styles.sectionTitle, { color: palette.text }]}>
                      Personal Documents
                    </AppText>
                    <View style={[styles.countPill, { backgroundColor: palette.surfaceAlt }]}>
                      <AppText variant="caption" style={{ color: palette.accentTeal, fontWeight: '700' }}>
                        {personalDocs.length}
                      </AppText>
                    </View>
                  </View>
                </View>
                {personalDocs.map((item) => (
                  <DocumentCard
                    key={item._id}
                    item={item}
                    onCopyNumber={handleCopyNumber}
                    onOpenFile={handleOpenFile}
                    onOpenLink={handleOpenLink}
                    onTogglePin={handleTogglePin}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </View>
            ) : null}

            {/* Company-wise Sections */}
            {(scopeTab === 'all' || scopeTab === 'company') && companyGroups.length > 0 ? (
              <View style={styles.sectionBlock}>
                {companyGroups.map(([compName, compDocs]) => (
                  <View key={compName} style={styles.companyGroup}>
                    <View style={[styles.companyHeader, { backgroundColor: palette.surfaceAlt, borderColor: palette.border }]}>
                      <View style={styles.sectionTitleRow}>
                        <Ionicons name="business-outline" size={16} color={palette.accentPurple} />
                        <AppText style={[styles.companyHeaderTitle, { color: palette.text }]} numberOfLines={1}>
                          {compName}
                        </AppText>
                        <View style={[styles.countPill, { backgroundColor: palette.surface }]}>
                          <AppText variant="caption" style={{ color: palette.accentPurple, fontWeight: '700' }}>
                            {compDocs.length}
                          </AppText>
                        </View>
                      </View>
                      <Pressable
                        onPress={() => openCreate('company', compName)}
                        style={[styles.quickAddBtn, { backgroundColor: `${palette.accentPurple}1A` }]}
                      >
                        <Ionicons name="add" size={15} color={palette.accentPurple} />
                        <AppText variant="caption" style={{ color: palette.accentPurple, fontWeight: '700' }}>
                          Add
                        </AppText>
                      </Pressable>
                    </View>

                    {compDocs.map((item) => (
                      <DocumentCard
                        key={item._id}
                        item={item}
                        onCopyNumber={handleCopyNumber}
                        onOpenFile={handleOpenFile}
                        onOpenLink={handleOpenLink}
                        onTogglePin={handleTogglePin}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                      />
                    ))}
                  </View>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <DocumentFormModal
        visible={modalVisible}
        editing={editing}
        defaultScope={defaultModalScope}
        defaultCompany={defaultModalCompany}
        personalTypes={safePersonalTypes}
        companyTypes={safeCompanyTypes}
        companies={allCompanies}
        onAddPersonalType={handleAddPersonalType}
        onAddCompanyType={handleAddCompanyType}
        onAddCompany={handleAddCompany}
        onSave={handleSave}
        onClose={() => setModalVisible(false)}
        onWarn={(title, message) =>
          setAlertState({
            visible: true,
            type: 'warning',
            title,
            message,
            confirmText: 'OK',
            onConfirm: () => setAlertState({ visible: false }),
          })
        }
        saving={saving}
      />

      <Loader overlay visible={openingFile} text="Opening attachment..." />
      <AlertDialog {...alertState} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 16,
    marginBottom: 12,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  heroTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroTotal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 1,
  },
  compPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroDivider: {
    height: 1,
    marginVertical: 10,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStatCell: {
    flex: 1,
    alignItems: 'center',
  },
  heroSep: {
    width: 1,
    height: 24,
  },
  heroStatNum: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  companyChips: {
    gap: 8,
    paddingBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  sectionBlock: {
    marginTop: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  countPill: {
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  companyGroup: {
    marginBottom: 10,
  },
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 10,
    gap: 8,
  },
  companyHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  quickAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
});
