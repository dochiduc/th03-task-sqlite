import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TaskRow({ task, onToggle, onEdit, onDelete, disabled }) {
  const isDone = Boolean(task.completed);

  return (
    <View style={[styles.row, isDone && styles.rowDone]}>
      <TouchableOpacity
        style={styles.toggleArea}
        onPress={() => onToggle(task)}
        disabled={disabled}
        activeOpacity={0.75}
      >
        <View style={[styles.checkbox, isDone && styles.checkboxDone]}>
          <Text style={styles.checkboxIcon}>{isDone ? '✓' : ''}</Text>
        </View>
        <View style={styles.textGroup}>
          <Text style={[styles.title, isDone && styles.titleDone]} numberOfLines={2}>
            {task.title}
          </Text>
          <Text style={styles.meta}>
            #{task.id} • {isDone ? 'Đã hoàn thành' : 'Đang thực hiện'}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => onEdit(task)}
          disabled={disabled}
        >
          <Text style={styles.editText}>Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => onDelete(task)}
          disabled={disabled}
        >
          <Text style={styles.deleteText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333333',
    borderLeftWidth: 4,
    borderLeftColor: '#D4AF37',
  },
  rowDone: {
    opacity: 0.78,
    borderLeftColor: '#666666',
  },
  toggleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxDone: {
    backgroundColor: '#C62828',
    borderColor: '#FFD700',
  },
  checkboxIcon: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
  },
  textGroup: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#AAAAAA',
  },
  meta: {
    color: '#999999',
    fontSize: 11,
    marginTop: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  editBtn: {
    backgroundColor: '#2A2410',
    borderWidth: 1,
    borderColor: '#D4AF37',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  editText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteBtn: {
    backgroundColor: '#3A1111',
    borderWidth: 1,
    borderColor: '#C62828',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteText: {
    color: '#FF6B6B',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
