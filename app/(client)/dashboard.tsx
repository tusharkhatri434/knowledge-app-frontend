import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { COLORS, SPACING, SIZES, TYPOGRAPHY, SHADOWS } from '../../src/shared/theme/theme';
import { Card, Avatar, Button, SkeletonLoader } from '../../src/shared/components/UIComponents';
import { BrandLogo } from '../../src/shared/components/BrandLogo';
import { useAuthStore } from '../../src/modules/auth/authStore';
import { useCasesQuery } from '../../src/modules/case/caseHooks';
import { useNotificationsQuery } from '../../src/modules/notifications/notificationHooks';
import { useAdvocatesQuery } from '../../src/modules/advocate/advocateHooks';
import { Ionicons } from '@expo/vector-icons';
import dayjs from 'dayjs';

const LEGAL_RESOURCES = [
  { id: '1', title: 'BNS Guide', desc: 'Bharatiya Nyaya Sanhita', icon: 'book-outline', color: COLORS.primary },
  { id: '2', title: 'IPC Basics', desc: 'Indian Penal Code', icon: 'hammer-outline', color: '#3B82F6' },
  { id: '3', title: 'Your Rights', desc: 'Citizen Protections', icon: 'scale-outline', color: '#10B981' },
  { id: '4', title: 'Cyber Laws', desc: 'Digital Security Act', icon: 'shield-outline', color: '#EC4899' },
];

export default function ClientDashboard() {
  const session = useAuthStore(state => state.session);
  const logout = useAuthStore(state => state.logout);

  const clientId = session?.profileId || 'cli-1';

  const { data: cases = [], isLoading: casesLoading } = useCasesQuery();
  const { data: notifications = [], isLoading: notifLoading } = useNotificationsQuery(clientId);
  const { data: advocates = [] } = useAdvocatesQuery();

  const clientCases = cases.filter(c => c.clientId === clientId);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to end your session?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          }
        }
      ]
    );
  };

  const handleResourcePress = (title: string, desc: string) => {
    Alert.alert('Legal Guide', `${title} (${desc}): Digital handbook opened successfully.`);
  };

  const handleChatPress = () => {
    router.push('/(client)/chats');
  };

  const handleViewCaseDetails = (caseItem: any) => {
    router.push({ pathname: '/(client)/case-detail', params: { id: caseItem.id } });
  };

  const getNotifIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('document') || t.includes('file')) return 'document-text-outline';
    if (t.includes('hearing') || t.includes('schedule') || t.includes('date') || t.includes('resched')) return 'calendar-outline';
    if (t.includes('counsel') || t.includes('assign') || t.includes('lawyer')) return 'ribbon-outline';
    return 'notifications-outline';
  };

  const formatTimestamp = (timestamp: string) => {
    const diff = dayjs().diff(dayjs(timestamp), 'hour');
    if (diff < 1) return 'Just now';
    if (diff < 24) return `${diff} hours ago`;
    if (diff < 48) return 'Yesterday';
    return dayjs(timestamp).format('DD MMM, YYYY');
  };

  const handleViewAllUpdates = () => {
    Alert.alert(
      'All Updates',
      notifications.length === 0 
        ? 'No notification logs yet.'
        : notifications.map(n => `[${dayjs(n.timestamp).format('DD MMM')}] ${n.title}: ${n.description}`).join('\n\n')
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BrandLogo size={32} />
          <Text style={styles.headerTitle}>Knowledge App</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleChatPress} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="chatbubble-outline" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={[styles.iconBtn, { marginLeft: 10 }]} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={24} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.namasteText}>Namaste, {session?.name?.split(' ')[0] || 'User'}</Text>
          <Text style={styles.welcomeSubtitle}>
            Welcome back to your legal dashboard. Here is your current status.
          </Text>
        </View>

        {/* Active Matters Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Matters</Text>
          
          {casesLoading ? (
            <SkeletonLoader height={240} />
          ) : clientCases.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="folder-open-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No registered active cases found.</Text>
              <Button
                title="Find an Advocate"
                onPress={() => router.push('/(client)/discovery')}
                variant="secondary"
                style={{ marginTop: SPACING.md, height: 40 }}
              />
            </Card>
          ) : (
            clientCases.map((c) => {
              const advocate = advocates.find(a => a.id === c.advocateId);
              const advocateName = advocate ? `Adv. ${advocate.name}` : 'Counsel Assigned';

              return (
                <View key={c.id} style={styles.matterCard}>
                  {/* Card Court Image Banner */}
                  <Image 
                    source={require('../../assets/images/court_desk.png')} 
                    style={styles.matterCardImage}
                    resizeMode="cover"
                  />
                  
                  {/* Card Content body */}
                  <View style={styles.matterCardContent}>
                    <View style={styles.ongoingBadge}>
                      <Text style={styles.ongoingBadgeText}>Ongoing</Text>
                    </View>
                    
                    <Text style={styles.caseTitle}>
                      {c.plaintiff} vs {c.defendants.join(', ')}
                    </Text>
                    
                    <View style={styles.cardDivider} />
                    
                    {/* Double Columns details */}
                    <View style={styles.detailsRow}>
                      <View style={styles.detailColumn}>
                        <Text style={styles.detailLabel}>Next Hearing</Text>
                        <Text style={styles.detailValue}>
                          {dayjs(c.hearingDate).format('MMM DD, YYYY')}
                        </Text>
                      </View>
                      <View style={styles.detailColumn}>
                        <Text style={styles.detailLabel}>Current Counsel</Text>
                        <Text style={styles.detailValue} numberOfLines={1}>
                          {advocateName}
                        </Text>
                      </View>
                    </View>

                    {/* Action button */}
                    <TouchableOpacity 
                      activeOpacity={0.8}
                      onPress={() => handleViewCaseDetails(c)}
                      style={styles.viewCaseDetailsBtn}
                    >
                      <Text style={styles.viewCaseDetailsBtnText}>View Case Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Find an Advocate Banner */}
        <View style={styles.bannerCta}>
          <Text style={styles.bannerText}>
            Need expert advice for a new matter? Connect with verified advocates specializing in Constitutional, Criminal, and Civil laws.
          </Text>
          <TouchableOpacity 
            activeOpacity={0.8} 
            onPress={() => router.push('/(client)/discovery')}
            style={styles.bannerBtn}
          >
            <Ionicons name="search" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
            <Text style={styles.bannerBtnText}>Find an Advocate</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Updates */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Updates</Text>
            {notifications.length > 0 && (
              <TouchableOpacity onPress={handleViewAllUpdates}>
                <Text style={styles.viewAllLink}>View All</Text>
              </TouchableOpacity>
            )}
          </View>

          {notifLoading ? (
            <SkeletonLoader height={60} />
          ) : notifications.length === 0 ? (
            <Text style={styles.emptyTextSub}>No recent updates or registry changes.</Text>
          ) : (
            notifications.slice(0, 2).map((notif) => (
              <View key={notif.id} style={styles.notifCard}>
                <View style={styles.notifIconCircle}>
                  <Ionicons name={getNotifIcon(notif.title)} size={20} color={COLORS.primary} />
                </View>
                <View style={styles.notifTextContainer}>
                  <Text style={styles.notifTitle}>{notif.title}</Text>
                  <Text style={styles.notifDesc} numberOfLines={2}>{notif.description}</Text>
                  <Text style={styles.notifTime}>{formatTimestamp(notif.timestamp)}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Legal Resources */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal Resources</Text>
          <View style={styles.resourcesGrid}>
            {LEGAL_RESOURCES.map((res) => (
              <TouchableOpacity
                key={res.id}
                activeOpacity={0.8}
                onPress={() => handleResourcePress(res.title, res.desc)}
                style={styles.resourceCard}
              >
                <View style={styles.resIconCircle}>
                  <Ionicons name={res.icon as any} size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.resCardTitle}>{res.title}</Text>
                <Text style={styles.resCardDesc}>{res.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    height: 60,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginLeft: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    padding: 6,
  },
  scrollContainer: {
    paddingVertical: SPACING.md,
  },
  welcomeSection: {
    paddingHorizontal: SPACING.lg,
    marginVertical: SPACING.md,
  },
  namasteText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  viewAllLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: SIZES.body - 1,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },
  emptyTextSub: {
    fontSize: SIZES.caption + 1,
    color: COLORS.textMuted,
    paddingVertical: SPACING.sm,
  },
  // Active Matter Card Layout
  matterCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS,
  },
  matterCardImage: {
    width: '100%',
    height: 150,
  },
  matterCardContent: {
    padding: SPACING.lg,
  },
  ongoingBadge: {
    backgroundColor: '#FFF1E6', // Light saffron
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  ongoingBadgeText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  caseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    lineHeight: 24,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
    opacity: 0.6,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  detailColumn: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  viewCaseDetailsBtn: {
    backgroundColor: '#8A3003', // Elegant dark brown/saffron brand color
    height: 46,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS,
  },
  viewCaseDetailsBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Find an Advocate Orange Banner
  bannerCta: {
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS,
  },
  bannerText: {
    fontSize: 14,
    color: COLORS.white,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: SPACING.md,
    fontWeight: '500',
  },
  bannerBtn: {
    backgroundColor: '#8A3003', // Brown accent button
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: 8,
    paddingHorizontal: SPACING.lg,
  },
  bannerBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Recent Updates Cards
  notifCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignItems: 'center',
    ...SHADOWS,
  },
  notifIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF1E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  notifTextContainer: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  notifDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginTop: 2,
  },
  notifTime: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  // Legal resources
  resourcesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  resourceCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS,
  },
  resIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF1E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  resCardTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  resCardDesc: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
});
