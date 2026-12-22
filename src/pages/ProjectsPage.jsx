import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import ProjectForm from '../components/ProjectForm';
import StatusBadge from '../components/StatusBadge';
import useProjects from '../hooks/useProjects';
import useSettings from '../hooks/useSettings';
import { formatDate } from '../utils/date';

export default function ProjectsPage() {
  const { projects, loading, addProject } = useProjects();
  const { settings, getStatusColor } = useSettings();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState([]);
  const [ownerFilter, setOwnerFilter] = useState([]);
  const [productFilter, setProductFilter] = useState('');
  const toggle = (setSelected, value) => {
    setSelected((selected) =>
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    );
  };
  const filtered = projects.filter(
    (project) =>
      !(
        (statusFilter.length > 0 && !statusFilter.includes(project.status)) ||
        (ownerFilter.length > 0 && !ownerFilter.includes(project.owner)) ||
        (productFilter && project.product !== productFilter)
      ),
  );
  const handleCreate = async (values) => {
    await addProject(values);
    setShowCreate(false);
  };
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          + สร้างโปรเจคใหม่
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5 space-y-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filters</p>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1.5">Status</p>
            <div className="flex flex-wrap gap-2">
              {settings.statuses.map((status) => (
                <label key={status.label} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={statusFilter.includes(status.label)}
                    onChange={() => toggle(setStatusFilter, status.label)}
                    className="rounded"
                  />
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: status.color,
                    }}
                  />
                  <span className="text-sm text-gray-700">{status.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1.5">Owner</p>
            <div className="flex flex-wrap gap-2">
              {settings.owners.map((owner) => (
                <label key={owner} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ownerFilter.includes(owner)}
                    onChange={() => toggle(setOwnerFilter, owner)}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">{owner}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1.5">Product</p>
            <select
              className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={productFilter}
              onChange={(event) => setProductFilter(event.target.value)}
            >
              <option value="">ทั้งหมด</option>
              {settings.products.map((product) => (
                <option key={product} value={product}>
                  {product}
                </option>
              ))}
            </select>
          </div>
          {(statusFilter.length > 0 || ownerFilter.length > 0 || productFilter) && (
            <button
              onClick={() => {
                setStatusFilter([]);
                setOwnerFilter([]);
                setProductFilter('');
              }}
              className="text-sm text-red-500 hover:underline self-end"
            >
              ล้าง filter
            </button>
          )}
        </div>
      </div>
      {loading ? (
        <div className="text-center py-16 text-gray-400">กำลังโหลด...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-4xl mb-2">📂</p>
          <p className="text-gray-500 font-medium">ไม่พบโปรเจคที่ตรงกับ filter</p>
          <p className="text-sm text-gray-400 mt-1">ลองปรับเงื่อนไขการค้นหาใหม่</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">ชื่อโปรเจค</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Product</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Owner</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">BRD Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">UAT Start</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">UAT End</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project, index) => (
                  <tr
                    key={project.id}
                    className={`border-b border-gray-100 cursor-pointer hover:bg-indigo-50 transition-colors ${index % 2 == 0 ? '' : 'bg-gray-50/50'}`}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate">
                      {project.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-medium">
                        {project.product}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{project.owner}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={project.status} color={getStatusColor(project.status)} />
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(project.brdDate)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(project.uatStartDate)}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(project.uatEndDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400">
            {'แสดง '}
            {filtered.length}
            {' จาก '}
            {projects.length}
            {' โปรเจค'}
          </div>
        </div>
      )}
      {showCreate && (
        <Modal title="สร้างโปรเจคใหม่" onClose={() => setShowCreate(false)}>
          <ProjectForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} />
        </Modal>
      )}
    </div>
  );
}
