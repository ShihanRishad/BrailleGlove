import { Platform, StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerActionButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#F1F3F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '400',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  scanSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  scanButton: {
    backgroundColor: '#050611ff',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  scanButtonDisabled: {
    backgroundColor: '#A0CAFF',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F3F5',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#495057',
  },
  deviceId: {
    fontSize: 12,
    color: '#ADB5BD',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#ADB5BD',
    marginTop: 16,
    fontSize: 16,
  },
  controlPanel: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    flex: 1,
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  panelHeaderDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E9ECEF',
    marginBottom: 24,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212529',
  },
  disconnectText: {
    color: '#FF5252',
    fontWeight: '600',
  },
  input: {
    height: 60,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: '#212529',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F1F3F5',
  },
  sendButton: {
    backgroundColor: '#28A745',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#A5D6A7',
  },
  buttonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  hint: {
    textAlign: 'center',
    marginTop: 16,
    color: '#ADB5BD',
    fontSize: 13,
    lineHeight: 18,
  },
  modeToggleContainer: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: '#F1F3F5',
    borderRadius: 120,
    padding: 4,
    marginBottom: 20,
  },
  modeTogglePill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modeToggleButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 100,
    zIndex: 1,
  },
  modeToggleButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabViewport: {
    flex: 1,
  },
  tabPane: {
    ...StyleSheet.absoluteFillObject,
  },
  modeToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C757D',
  },
  modeToggleTextActive: {
    color: '#212529',
  },
  gridTable: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: '#E9ECEF',
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
  },
  gridCell: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E9ECEF',
  },
  gridCellSelected: {
    backgroundColor: '#E8F5E9',
  },
  gridItemText: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '700',
    color: '#212529',
  },
  gridItemTextSelected: {
    color: '#1B5E20',
  },
  gridTrailLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  gridTrailSegment: {
    position: 'absolute',
    backgroundColor: '#39D353',
    shadowColor: '#39D353',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 3,
  },
  gridTrailDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#39D353',
    shadowColor: '#39D353',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  lookoutSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  lookoutInput: {
    flex: 1,
    height: 56,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#212529',
    borderWidth: 1,
    borderColor: '#F1F3F5',
  },
  lookoutIconButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#F1F3F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lookoutSearchButton: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  lookoutSearchButtonDisabled: {
    opacity: 0.45,
  },
  lookoutAnswerPanel: {
    flex: 1,
    minHeight: 170,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#F1F3F5',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  lookoutAnswerText: {
    color: '#111827',
    fontSize: 44,
    lineHeight: 52,
    fontWeight: '800',
    textAlign: 'center',
  },
});

export const darkStyles = StyleSheet.create({
  container: {
    backgroundColor: '#121212',
  },
  title: {
    color: '#FFFFFF',
  },
  headerActionButton: {
    backgroundColor: '#1C1C1E',
    borderColor: '#2C2C2E',
  },
  scanButton: {
    backgroundColor: '#FFFFFF',
  },
  scanButtonText: {
    color: '#121212',
  },
  deviceCard: {
    backgroundColor: '#1C1C1E',
    borderColor: '#2C2C2E',
  },
  deviceName: {
    color: '#E5E5EA',
  },
  deviceId: {
    color: '#8E8E93',
  },
  emptyText: {
    color: '#8E8E93',
  },
  panelTitle: {
    color: '#FFFFFF',
  },
  panelHeaderDivider: {
    backgroundColor: '#3A3A3C',
  },
  input: {
    backgroundColor: '#2C2C2E',
    color: '#FFFFFF',
    borderColor: '#3A3A3C',
  },
  disabledButton: {
    backgroundColor: '#2E7D32',
    opacity: 0.6,
  },
  hint: {
    color: '#8E8E93',
  },
  modeToggleContainer: {
    backgroundColor: '#2C2C2E',
  },
  modeToggleButtonActive: {
    backgroundColor: '#3A3A3C',
  },
  modeToggleText: {
    color: '#8E8E93',
  },
  modeToggleTextActive: {
    color: '#FFFFFF',
  },
  gridTable: {
    borderColor: '#3A3A3C',
  },
  gridCell: {
    backgroundColor: '#2C2C2E',
    borderColor: '#3A3A3C',
  },
  gridCellSelected: {
    backgroundColor: '#17381F',
  },
  gridItemText: {
    color: '#FFFFFF',
  },
  lookoutIconButton: {
    backgroundColor: '#2C2C2E',
    borderColor: '#3A3A3C',
  },
  lookoutAnswerPanel: {
    backgroundColor: '#2C2C2E',
    borderColor: '#3A3A3C',
  },
  lookoutAnswerText: {
    color: '#FFFFFF',
  },
});
