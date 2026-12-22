import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Modal from '../components/Modal';
import ProjectForm from '../components/ProjectForm';
import StatusBadge from '../components/StatusBadge';
import useComments from '../hooks/useComments';
import useProject from '../hooks/useProject';
import useProjects from '../hooks/useProjects';
import useSettings from '../hooks/useSettings';
import { formatDate, formatDateTime } from '../utils/date';

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      {children}
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { project, loading } = useProject(id);
  const { updateProject, deleteProject } = useProjects();
  const { comments, addComment } = useComments(id);
  const { settings, getStatusColor } = useSettings();
  const [showEdit, setShowEdit] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [author, setAuthor] = useState('');
  // ผู้เขียน comment: ใช้รายชื่อ Owner จากหน้า Maintenance
  const commentAuthor = author || settings.owners[0] || '';
  const [submitting, setSubmitting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  return loading ? (
    <div className="text-center py-16 text-gray-400">กำลังโหลด...</div>
  ) : project ? (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => navigate('/projects')}
          className="text-gray-400 hover:text-gray-600 text-sm flex items-center gap-1"
        >
          ← Projects
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-sm text-gray-600 truncate">{project.name}</span>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
        <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            {project.description && (
              <p className="mt-1 text-gray-500 text-sm whitespace-pre-wrap">{project.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setShowEdit(true)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition-colors"
            >
              แก้ไข
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className="px-3 py-1.5 text-sm border border-red-200 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
            >
              ลบ
            </button>
          </div>
        </div>
        <div className="px-6 py-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Field label="Status">
            <StatusBadge status={project.status} color={getStatusColor(project.status)} />
          </Field>
          <Field label="Product">
            <span className="bg-gray-100 px-2 py-0.5 rounded text-sm font-medium">
              {project.product || '-'}
            </span>
          </Field>
          <Field label="Owner">
            <span className="text-sm text-gray-800 font-medium">{project.owner || '-'}</span>
          </Field>
          <Field label="BRD Date">
            <span className="text-sm text-gray-800">{formatDate(project.brdDate)}</span>
          </Field>
          <Field label="UAT Start">
            <span className="text-sm text-gray-800">{formatDate(project.uatStartDate)}</span>
          </Field>
          <Field label="UAT End">
            <span className="text-sm text-gray-800">{formatDate(project.uatEndDate)}</span>
          </Field>
        </div>
        <div className="px-6 pb-3 text-xs text-gray-400 border-t border-gray-50 pt-3">
          {'สร้างเมื่อ: '}
          {formatDateTime(project.createdAt)}
          {' · แก้ไขล่าสุด: '}
          {formatDateTime(project.updatedAt)}
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Comments ({comments.length})</h2>
        </div>
        {comments.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400 text-sm">ยังไม่มี comment</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {comments.map((comment) => (
              <div key={comment.id} className="px-6 py-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm text-gray-800">{comment.author}</span>
                  <span className="text-xs text-gray-400">{formatDateTime(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.text}</p>
              </div>
            ))}
          </div>
        )}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              commentText.trim() &&
                (setSubmitting(true),
                await addComment(commentText.trim(), commentAuthor),
                setCommentText(''),
                setSubmitting(false));
            }}
            className="space-y-2"
          >
            <div className="flex gap-2 items-center">
              <select
                value={commentAuthor}
                onChange={(event) => setAuthor(event.target.value)}
                className="text-sm border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                {settings.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </select>
              <span className="text-sm text-gray-500">กำลังเขียน comment</span>
            </div>
            <div className="flex gap-2">
              <textarea
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="พิมพ์ comment..."
                rows={2}
                className="flex-1 text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors self-end"
              >
                ส่ง
              </button>
            </div>
          </form>
        </div>
      </div>
      {showEdit && (
        <Modal title="แก้ไขโปรเจค" onClose={() => setShowEdit(false)}>
          <ProjectForm
            initial={project}
            onSubmit={async (values) => {
              await updateProject(id, values);
              setShowEdit(false);
            }}
            onCancel={() => setShowEdit(false)}
          />
        </Modal>
      )}
      {showDelete && (
        <Modal title="ยืนยันการลบ" onClose={() => setShowDelete(false)}>
          <p className="text-gray-600 mb-4">
            {'คุณต้องการลบโปรเจค '}
            <strong>{project.name}</strong>
            {' ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้'}
          </p>
          <div className="flex gap-3">
            <button
              onClick={async () => {
                await deleteProject(id);
                navigate('/projects');
              }}
              className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700"
            >
              ลบ
            </button>
            <button
              onClick={() => setShowDelete(false)}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
            >
              ยกเลิก
            </button>
          </div>
        </Modal>
      )}
    </div>
  ) : (
    <div className="text-center py-16">
      <p className="text-gray-500">ไม่พบโปรเจค</p>
      <button onClick={() => navigate('/projects')} className="mt-4 text-indigo-600 hover:underline">
        ← กลับไปหน้า Projects
      </button>
    </div>
  );
}
