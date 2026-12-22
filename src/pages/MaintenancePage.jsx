import { useEffect, useState } from 'react';
import useSettings from '../hooks/useSettings';

function ListSection({ title, icon, items, onSave, renderItem, newItemPlaceholder }) {
  const [list, setList] = useState(items);
  const [newItem, setNewItem] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setList(items);
  }, [items]);
  const save = async (next) => {
    setSaving(true);
    await onSave(next);
    setSaving(false);
  };
  const handleAdd = async () => {
    if (!newItem.trim()) return;
    const next = [...list, newItem.trim()];
    setList(next);
    setNewItem('');
    await save(next);
  };
  const handleDelete = async (target) => {
    const next = list.filter((item, index) => index !== target);
    setList(next);
    await save(next);
  };
  const startEdit = (index) => {
    setEditingIndex(index);
    setEditValue(list[index]);
  };
  const commitEdit = async () => {
    if (!editValue.trim()) return;
    const next = list.map((item, index) => (index === editingIndex ? editValue.trim() : item));
    setList(next);
    setEditingIndex(null);
    await save(next);
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h2 className="font-semibold text-gray-900">{title}</h2>
        <span className="ml-auto text-xs text-gray-400">
          {list.length}
          {' items'}
        </span>
      </div>
      <div className="divide-y divide-gray-100">
        {list.map((item, index) => (
          <div key={index} className="px-5 py-3 flex items-center gap-3">
            {editingIndex === index ? (
              <>
                <input
                  className="flex-1 text-sm border border-indigo-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editValue}
                  onChange={(event) => setEditValue(event.target.value)}
                  onKeyDown={(event) => {
                    event.key === 'Enter' && commitEdit();
                    event.key === 'Escape' && setEditingIndex(null);
                  }}
                  autoFocus
                />
                <button
                  onClick={commitEdit}
                  disabled={saving}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  บันทึก
                </button>
                <button
                  onClick={() => setEditingIndex(null)}
                  className="text-xs text-gray-400 hover:underline"
                >
                  ยกเลิก
                </button>
              </>
            ) : (
              <>
                <div className="flex-1">{renderItem(item)}</div>
                <button
                  onClick={() => startEdit(index)}
                  className="text-xs text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  แก้ไข
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  ลบ
                </button>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex gap-2">
        <input
          className="flex-1 text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={newItem}
          onChange={(event) => setNewItem(event.target.value)}
          placeholder={newItemPlaceholder}
          onKeyDown={(event) => {
            event.key === 'Enter' && handleAdd();
          }}
        />
        <button
          onClick={handleAdd}
          disabled={!newItem.trim() || saving}
          className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          + เพิ่ม
        </button>
      </div>
    </div>
  );
}

function StatusSection({ statuses, onSave }) {
  const [list, setList] = useState(statuses);
  const [newLabel, setNewLabel] = useState('');
  const [newColor, setNewColor] = useState('#6B7280');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editLabel, setEditLabel] = useState('');
  const [editColor, setEditColor] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setList(statuses);
  }, [statuses]);
  const save = async (next) => {
    setSaving(true);
    await onSave(next);
    setSaving(false);
  };
  const handleAdd = async () => {
    if (!newLabel.trim()) return;
    const next = [
      ...list,
      {
        label: newLabel.trim(),
        color: newColor,
      },
    ];
    setList(next);
    setNewLabel('');
    setNewColor('#6B7280');
    await save(next);
  };
  const handleDelete = async (target) => {
    const next = list.filter((item, index) => index !== target);
    setList(next);
    await save(next);
  };
  const startEdit = (index) => {
    setEditingIndex(index);
    setEditLabel(list[index].label);
    setEditColor(list[index].color);
  };
  const commitEdit = async () => {
    if (!editLabel.trim()) return;
    const next = list.map((item, index) =>
      index === editingIndex
        ? {
            label: editLabel.trim(),
            color: editColor,
          }
        : item,
    );
    setList(next);
    setEditingIndex(null);
    await save(next);
  };
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
        <span className="text-lg">🏷️</span>
        <h2 className="font-semibold text-gray-900">Statuses</h2>
        <span className="ml-auto text-xs text-gray-400">
          {list.length}
          {' items'}
        </span>
      </div>
      <div className="divide-y divide-gray-100">
        {list.map((item, index) => (
          <div key={index} className="px-5 py-3 flex items-center gap-3">
            {editingIndex === index ? (
              <>
                <input
                  type="color"
                  value={editColor}
                  onChange={(event) => setEditColor(event.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0"
                />
                <input
                  className="flex-1 text-sm border border-indigo-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={editLabel}
                  onChange={(event) => setEditLabel(event.target.value)}
                  onKeyDown={(event) => {
                    event.key === 'Enter' && commitEdit();
                    event.key === 'Escape' && setEditingIndex(null);
                  }}
                  autoFocus
                />
                <button
                  onClick={commitEdit}
                  disabled={saving}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  บันทึก
                </button>
                <button
                  onClick={() => setEditingIndex(null)}
                  className="text-xs text-gray-400 hover:underline"
                >
                  ยกเลิก
                </button>
              </>
            ) : (
              <>
                <span
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: item.color,
                  }}
                />
                <span className="flex-1 text-sm text-gray-800">{item.label}</span>
                <span className="text-xs text-gray-400 font-mono">{item.color}</span>
                <button
                  onClick={() => startEdit(index)}
                  className="text-xs text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  แก้ไข
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  ลบ
                </button>
              </>
            )}
          </div>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex gap-2 items-center">
        <input
          type="color"
          value={newColor}
          onChange={(event) => setNewColor(event.target.value)}
          className="w-8 h-8 rounded cursor-pointer border-0 flex-shrink-0"
        />
        <input
          className="flex-1 text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={newLabel}
          onChange={(event) => setNewLabel(event.target.value)}
          placeholder="ชื่อ status ใหม่"
          onKeyDown={(event) => {
            event.key === 'Enter' && handleAdd();
          }}
        />
        <button
          onClick={handleAdd}
          disabled={!newLabel.trim() || saving}
          className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          + เพิ่ม
        </button>
      </div>
    </div>
  );
}

export default function MaintenancePage() {
  const { settings, updateSettings, loading } = useSettings();
  return loading ? (
    <div className="text-center py-16 text-gray-400">กำลังโหลด...</div>
  ) : (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Maintenance</h1>
      <div className="space-y-6">
        <ListSection
          title="Owners"
          icon="👤"
          items={settings.owners}
          onSave={(owners) => updateSettings({ owners })}
          renderItem={(name) => <span className="text-sm text-gray-800">{name}</span>}
          newItemPlaceholder="ชื่อ owner ใหม่"
        />
        <ListSection
          title="Products"
          icon="📦"
          items={settings.products}
          onSave={(products) => updateSettings({ products })}
          renderItem={(name) => <span className="text-sm text-gray-800">{name}</span>}
          newItemPlaceholder="ชื่อ product ใหม่"
        />
        <StatusSection statuses={settings.statuses} onSave={(statuses) => updateSettings({ statuses })} />
      </div>
    </div>
  );
}
