import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  StyleSheet,
  StatusBar,
} from 'react-native';
import {
  MAX_TITLE_LENGTH,
  loadTasks,
  insertTask,
  updateTask,
  toggleTaskCompleted,
  deleteTask,
} from './src/db/tasksDb';
import TaskRow from './src/components/TaskRow';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [titleInput, setTitleInput] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const refreshFromDb = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const rows = await loadTasks();
      setTasks(rows);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu từ SQLite.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshFromDb(true);
  }, [refreshFromDb]);

  const handleSubmit = async () => {
    if (busy) return;
    setFeedback(null);
    setError(null);

    const trimmed = titleInput.trim();
    if (!trimmed) {
      setError('Vui lòng nhập tên công việc (không nhận chuỗi rỗng hoặc khoảng trắng).');
      return;
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      setError(`Tiêu đề vượt quá ${MAX_TITLE_LENGTH} ký tự.`);
      return;
    }

    setBusy(true);
    try {
      if (editingTask) {
        await updateTask(editingTask.id, trimmed);
        setFeedback(`Đã cập nhật công việc #${editingTask.id}.`);
        setEditingTask(null);
      } else {
        await insertTask(trimmed);
        setFeedback('Đã lưu công việc mới vào SQLite.');
      }
      setTitleInput('');
      await refreshFromDb(false);
    } catch (err) {
      setError(err.message || 'Thao tác SQLite thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleStartEdit = (task) => {
    setError(null);
    setFeedback(null);
    setEditingTask(task);
    setTitleInput(task.title);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setTitleInput('');
    setError(null);
  };

  const handleToggle = async (task) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await toggleTaskCompleted(task.id, !task.completed);
      await refreshFromDb(false);
    } catch (err) {
      setError(err.message || 'Không thể đổi trạng thái công việc.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (task) => {
    if (busy) return;
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa công việc "${task.title}" khỏi SQLite không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            setError(null);
            setFeedback(null);
            try {
              await deleteTask(task.id);
              if (editingTask?.id === task.id) {
                setEditingTask(null);
                setTitleInput('');
              }
              setFeedback(`Đã xóa công việc #${task.id}.`);
              await refreshFromDb(false);
            } catch (err) {
              setError(err.message || 'Không thể xóa công việc.');
            } finally {
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const completedCount = tasks.filter((t) => Boolean(t.completed)).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>QUẢN LÝ CÔNG VIỆC (SQLITE)</Text>
        <Text style={styles.headerSub}>
          TH03 • Lưu cục bộ • Hoàn thành {completedCount}/{tasks.length}
        </Text>
      </View>

      {/* Form thêm / sửa */}
      <View style={styles.formBox}>
        <TextInput
          style={styles.input}
          placeholder={
            editingTask ? `Đang sửa #${editingTask.id}...` : 'Nhập tên công việc mới...'
          }
          placeholderTextColor="#888888"
          value={titleInput}
          onChangeText={setTitleInput}
          editable={!busy}
        />
        <View style={styles.formActions}>
          <TouchableOpacity
            style={[styles.primaryBtn, busy && styles.disabled]}
            onPress={handleSubmit}
            disabled={busy}
          >
            <Text style={styles.primaryBtnText}>
              {editingTask ? 'Lưu sửa' : 'Thêm'}
            </Text>
          </TouchableOpacity>
          {editingTask && (
            <TouchableOpacity
              style={[styles.cancelBtn, busy && styles.disabled]}
              onPress={handleCancelEdit}
              disabled={busy}
            >
              <Text style={styles.cancelBtnText}>Hủy</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.counterText}>
          {titleInput.trim().length}/{MAX_TITLE_LENGTH} ký tự
        </Text>
      </View>

      {/* Tìm kiếm */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm công việc..."
          placeholderTextColor="#888888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity
          style={[styles.reloadBtn, (loading || busy) && styles.disabled]}
          onPress={() => refreshFromDb(true)}
          disabled={loading || busy}
        >
          <Text style={styles.reloadText}>Tải lại</Text>
        </TouchableOpacity>
      </View>

      {/* Thông báo lỗi / phản hồi */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}
      {feedback && !error && (
        <View style={styles.infoBanner}>
          <Text style={styles.infoText}>✓ {feedback}</Text>
        </View>
      )}

      {/* Danh sách */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#D4AF37" />
          <Text style={styles.loadingText}>Đang mở SQLite & tải công việc...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TaskRow
              task={item}
              onToggle={handleToggle}
              onEdit={handleStartEdit}
              onDelete={handleDelete}
              disabled={busy}
            />
          )}
          contentContainerStyle={
            filteredTasks.length === 0 ? styles.center : styles.listContent
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {searchQuery.trim()
                ? `Không tìm thấy công việc khớp "${searchQuery}".`
                : 'Chưa có công việc nào trong SQLite.'}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#C62828',
  },
  headerTitle: { color: '#FFD700', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.8 },
  headerSub: { color: '#BBBBBB', fontSize: 12, marginTop: 4 },
  formBox: { paddingHorizontal: 16, paddingTop: 12 },
  input: {
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#444444',
    fontSize: 14,
  },
  formActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#C62828',
    borderWidth: 1,
    borderColor: '#D4AF37',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFD700', fontWeight: 'bold', fontSize: 14 },
  cancelBtn: {
    backgroundColor: '#262626',
    borderWidth: 1,
    borderColor: '#666666',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  cancelBtnText: { color: '#DDDDDD', fontSize: 13 },
  counterText: { color: '#888888', fontSize: 11, marginTop: 4, textAlign: 'right' },
  searchRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  searchInput: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    fontSize: 13,
  },
  reloadBtn: {
    backgroundColor: '#2A2410',
    borderWidth: 1,
    borderColor: '#D4AF37',
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  reloadText: { color: '#FFD700', fontWeight: 'bold', fontSize: 12 },
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#3A1111',
    borderWidth: 1,
    borderColor: '#FF5252',
    borderRadius: 8,
    padding: 10,
  },
  errorText: { color: '#FF8A80', fontSize: 13 },
  infoBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#17291A',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 8,
    padding: 10,
  },
  infoText: { color: '#A5D6A7', fontSize: 13 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { color: '#D4AF37', marginTop: 10, fontSize: 14 },
  emptyText: { color: '#999999', fontSize: 14, textAlign: 'center' },
  disabled: { opacity: 0.5 },
});
