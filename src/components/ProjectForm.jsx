import { useEffect, useState } from 'react';
import useSettings from '../hooks/useSettings';

const EMPTY_FORM = {
  name: '',
  description: '',
  product: '',
  owner: '',
  brdDate: '',
  uatStartDate: '',
  uatEndDate: '',
  status: '',
};

export default function ProjectForm({ initial, onSubmit, onCancel }) {
  const { settings, getStatusColor } = useSettings();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    initial &&
      setForm({
        name: initial.name ?? '',
        description: initial.description ?? '',
        product: initial.product ?? '',
        owner: initial.owner ?? '',
        brdDate: initial.brdDate ?? '',
        uatStartDate: initial.uatStartDate ?? '',
        uatEndDate: initial.uatEndDate ?? '',
        status: initial.status ?? '',
      });
  }, [initial]);
  const handleChange = (field) => (event) =>
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  const validate = () => {
    const nextErrors = {};
    form.name.trim() || (nextErrors.name = 'กรุณากรอกชื่อโปรเจค');
    form.status || (nextErrors.status = 'กรุณาเลือก status');
    form.product || (nextErrors.product = 'กรุณาเลือก product');
    form.owner || (nextErrors.owner = 'กรุณาเลือก owner');
    return nextErrors;
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    onSubmit(form);
  };
  const inputClass =
    'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';
  const labelClass = 'block text-sm font-medium text-gray-700';
  const errorClass = 'mt-1 text-xs text-red-500';
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>
          {'ชื่อโปรเจค '}
          <span className="text-red-500">*</span>
        </label>
        <input
          className={inputClass}
          value={form.name}
          onChange={handleChange('name')}
          placeholder="ชื่อโปรเจค"
        />
        {errors.name && <p className={errorClass}>{errors.name}</p>}
      </div>
      <div>
        <label className={labelClass}>รายละเอียด</label>
        <textarea
          className={inputClass}
          rows={3}
          value={form.description}
          onChange={handleChange('description')}
          placeholder="รายละเอียด..."
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            {'Product '}
            <span className="text-red-500">*</span>
          </label>
          <select className={inputClass} value={form.product} onChange={handleChange('product')}>
            <option value="">-- เลือก Product --</option>
            {settings.products.map((product) => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>
          {errors.product && <p className={errorClass}>{errors.product}</p>}
        </div>
        <div>
          <label className={labelClass}>
            {'Owner '}
            <span className="text-red-500">*</span>
          </label>
          <select className={inputClass} value={form.owner} onChange={handleChange('owner')}>
            <option value="">-- เลือก Owner --</option>
            {settings.owners.map((owner) => (
              <option key={owner} value={owner}>
                {owner}
              </option>
            ))}
          </select>
          {errors.owner && <p className={errorClass}>{errors.owner}</p>}
        </div>
      </div>
      <div>
        <label className={labelClass}>
          {'Status '}
          <span className="text-red-500">*</span>
        </label>
        <div className="mt-1 relative">
          <select className={inputClass} value={form.status} onChange={handleChange('status')}>
            <option value="">-- เลือก Status --</option>
            {settings.statuses.map((status) => (
              <option key={status.label} value={status.label}>
                {status.label}
              </option>
            ))}
          </select>
          {form.status && (
            <span
              className="absolute right-8 top-2.5 w-3 h-3 rounded-full"
              style={{
                backgroundColor: getStatusColor(form.status),
              }}
            />
          )}
        </div>
        {errors.status && <p className={errorClass}>{errors.status}</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>BRD Date</label>
          <input type="date" className={inputClass} value={form.brdDate} onChange={handleChange('brdDate')} />
        </div>
        <div>
          <label className={labelClass}>UAT Start Date</label>
          <input
            type="date"
            className={inputClass}
            value={form.uatStartDate}
            onChange={handleChange('uatStartDate')}
          />
        </div>
        <div>
          <label className={labelClass}>UAT End Date</label>
          <input
            type="date"
            className={inputClass}
            value={form.uatEndDate}
            onChange={handleChange('uatEndDate')}
          />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          {initial ? 'บันทึกการแก้ไข' : 'สร้างโปรเจค'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-md text-sm font-medium border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          ยกเลิก
        </button>
      </div>
    </form>
  );
}
