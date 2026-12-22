import { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDays,
  addMonths,
  differenceInDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
} from 'date-fns';
import { th } from 'date-fns/locale';
import Modal from '../components/Modal';
import ProjectForm from '../components/ProjectForm';
import StatusBadge from '../components/StatusBadge';
import useProjects from '../hooks/useProjects';
import useSettings from '../hooks/useSettings';
import { formatDate } from '../utils/date';

const VIEW_MODES = {
  day: { label: 'วัน', pxPerDay: 44 },
  week: { label: 'สัปดาห์', pxPerDay: 80 / 7 },
  month: { label: 'เดือน', pxPerDay: 120 / 30 },
};
const ROW_HEIGHT = 56;
const LEFT_WIDTH = 400;
const PRODUCT_WIDTH = 76;
const OWNER_WIDTH = 68;

export default function TimelinePage() {
  const { projects, loading, addProject, updateProject } = useProjects();
  const { settings, getStatusColor } = useSettings();
  const [view, setView] = useState('month');
  const [ownerFilter, setOwnerFilter] = useState([]);
  const [statusFilter, setStatusFilter] = useState([]);
  const [tooltip, setTooltip] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const scrollRef = useRef(null);
  const pxPerDay = VIEW_MODES[view].pxPerDay;
  const toggle = (setSelected, value) =>
    setSelected((selected) =>
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    );
  const allStatusesSelected =
    settings.statuses.length > 0 && settings.statuses.every((status) => statusFilter.includes(status.label));
  const visible = useMemo(
    () =>
      projects
        .filter(
          (project) =>
            !(
              !project.uatStartDate ||
              !project.uatEndDate ||
              (ownerFilter.length && !ownerFilter.includes(project.owner)) ||
              (statusFilter.length && !statusFilter.includes(project.status))
            ),
        )
        .sort((a, b) => new Date(a.uatEndDate) - new Date(b.uatEndDate)),
    [projects, ownerFilter, statusFilter],
  );
  const { rangeStart, rangeEnd } = useMemo(() => {
    if (visible.length === 0)
      return {
        rangeStart: startOfMonth(new Date()),
        rangeEnd: endOfMonth(addMonths(new Date(), 3)),
      };
    const dates = visible.flatMap((project) => [
      new Date(project.uatStartDate),
      new Date(project.uatEndDate),
    ]);
    const earliest = new Date(Math.min(...dates));
    const latest = new Date(Math.max(...dates));
    return {
      rangeStart: startOfMonth(addDays(earliest, -20)),
      rangeEnd: endOfMonth(addDays(latest, 20)),
    };
  }, [visible]);
  const totalDays = differenceInDays(rangeEnd, rangeStart) || 1;
  const totalWidth = Math.ceil(totalDays * pxPerDay);
  const columns = useMemo(
    () =>
      view === 'day'
        ? eachDayOfInterval({
            start: rangeStart,
            end: rangeEnd,
          }).map((item) => ({
            date: item,
            left: differenceInDays(item, rangeStart) * pxPerDay,
            width: pxPerDay,
            label: format(item, 'd'),
            isMonthStart: format(item, 'd') === '1',
            isWeekend: [0, 6].includes(item.getDay()),
          }))
        : view === 'week'
          ? eachWeekOfInterval(
              {
                start: rangeStart,
                end: rangeEnd,
              },
              {
                weekStartsOn: 1,
              },
            ).map((item) => {
              const weekEnd = endOfWeek(item, {
                weekStartsOn: 1,
              });
              const visibleStart = item < rangeStart ? rangeStart : item;
              const visibleEnd = weekEnd > rangeEnd ? rangeEnd : weekEnd;
              return {
                date: item,
                left: differenceInDays(visibleStart, rangeStart) * pxPerDay,
                width: Math.max((differenceInDays(visibleEnd, visibleStart) + 1) * pxPerDay, 2),
                label: format(item, 'd MMM', {
                  locale: th,
                }),
                isMonthStart: isSameMonth(item, addDays(item, -1)) === false,
              };
            })
          : eachMonthOfInterval({
              start: rangeStart,
              end: rangeEnd,
            }).map((item) => {
              const monthEnd = endOfMonth(item);
              const days = differenceInDays(monthEnd > rangeEnd ? rangeEnd : monthEnd, item) + 1;
              return {
                date: item,
                left: differenceInDays(item, rangeStart) * pxPerDay,
                width: days * pxPerDay,
                label: format(item, 'MMM yyyy', {
                  locale: th,
                }),
              };
            }),
    [view, rangeStart, rangeEnd, pxPerDay],
  );
  const todayLeft = useMemo(() => {
    const today = new Date();
    return today < rangeStart || today > rangeEnd ? null : differenceInDays(today, rangeStart) * pxPerDay;
  }, [rangeStart, rangeEnd, pxPerDay]);
  const getBar = (project) => {
    const start = new Date(project.uatStartDate);
    const end = new Date(project.uatEndDate);
    return {
      left: differenceInDays(start, rangeStart) * pxPerDay,
      width: Math.max(differenceInDays(end, start) * pxPerDay, 6),
      color: getStatusColor(project.status),
    };
  };
  useEffect(() => {
    if (!scrollRef.current || todayLeft == null) return;
    const container = scrollRef.current;
    const target = todayLeft - container.clientWidth / 2;
    container.scrollLeft = Math.max(0, target);
  }, [view, todayLeft]);
  return loading ? (
    <div className="text-center py-16 text-gray-400">กำลังโหลด...</div>
  ) : (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Timeline</h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-gray-100 rounded-lg p-1 gap-1">
            {Object.entries(VIEW_MODES).map(([key, mode]) => (
              <button
                key={key}
                onClick={() => setView(key)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${view === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors whitespace-nowrap"
          >
            + สร้างโปรเจคใหม่
          </button>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-5">
        <div className="flex flex-wrap gap-6">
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
            <div className="flex items-center gap-2 mb-1.5">
              <p className="text-sm font-medium text-gray-700">Status</p>
              <button
                type="button"
                onClick={() =>
                  setStatusFilter(allStatusesSelected ? [] : settings.statuses.map((status) => status.label))
                }
                className="text-xs font-medium text-indigo-600 border border-indigo-200 rounded-md px-2 py-0.5 hover:bg-indigo-50 transition-colors"
              >
                {allStatusesSelected ? 'Clear all' : 'Select all'}
              </button>
            </div>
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
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-4xl mb-2">📅</p>
          <p className="text-gray-500 font-medium">ไม่พบโปรเจคที่มีวันที่ UAT</p>
          <p className="text-sm text-gray-400 mt-1">เพิ่มวันที่ UAT ในโปรเจคเพื่อแสดงใน Timeline</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex">
            <div
              className="flex-shrink-0 border-r border-gray-200 z-10 bg-white"
              style={{
                width: LEFT_WIDTH,
              }}
            >
              <div className="h-10 border-b border-gray-200 bg-gray-50 flex items-center px-3 gap-2">
                <span className="flex-1 text-xs font-semibold text-gray-500">โปรเจค</span>
                <span
                  className="text-xs font-semibold text-gray-500 text-center"
                  style={{
                    width: PRODUCT_WIDTH,
                  }}
                >
                  Product
                </span>
                <span
                  className="text-xs font-semibold text-gray-500 text-center"
                  style={{
                    width: OWNER_WIDTH,
                  }}
                >
                  Owner
                </span>
              </div>
              {visible.map((project, index) => (
                <div
                  key={project.id}
                  className={`flex items-center px-3 gap-2 border-b border-gray-100 cursor-pointer group hover:bg-indigo-50 transition-colors ${index % 2 == 1 ? 'bg-gray-50/50' : ''}`}
                  style={{
                    height: ROW_HEIGHT,
                  }}
                  onClick={() => setEditing(project)}
                >
                  <div className="flex-1 flex items-center gap-1 min-w-0">
                    <span className="text-sm font-medium text-gray-800 group-hover:text-indigo-600 transition-colors leading-tight break-words line-clamp-2">
                      {project.name}
                    </span>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 text-xs flex-shrink-0">
                      ✏️
                    </span>
                  </div>
                  <div
                    className="flex justify-center flex-shrink-0"
                    style={{
                      width: PRODUCT_WIDTH,
                    }}
                  >
                    {project.product ? (
                      <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded text-center">
                        {project.product}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">-</span>
                    )}
                  </div>
                  <div
                    className="flex justify-center flex-shrink-0"
                    style={{
                      width: OWNER_WIDTH,
                    }}
                  >
                    {project.owner ? (
                      <span className="bg-indigo-50 text-indigo-600 text-xs font-medium px-2 py-0.5 rounded text-center">
                        {project.owner}
                      </span>
                    ) : (
                      <span className="text-gray-300 text-xs">-</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div
              ref={scrollRef}
              className="flex-1 overflow-x-auto"
              style={{
                scrollbarWidth: 'auto',
                scrollbarColor: '#a5b4fc #f1f5f9',
              }}
            >
              <div
                style={{
                  width: totalWidth,
                  position: 'relative',
                }}
              >
                <div
                  className="flex border-b border-gray-200 bg-gray-50 sticky top-0 z-10"
                  style={{
                    height: 40,
                  }}
                >
                  {columns.map((col, index) => (
                    <div
                      key={index}
                      className={`absolute top-0 flex flex-col justify-center border-l border-gray-200 px-1 overflow-hidden select-none ${col.isMonthStart ? 'border-l-gray-400' : ''}`}
                      style={{
                        left: col.left,
                        width: col.width,
                        height: 40,
                      }}
                    >
                      <span
                        className={`text-xs truncate ${view === 'day' && col.isWeekend ? 'text-red-400' : 'text-gray-500'}`}
                      >
                        {col.label}
                      </span>
                      {view === 'week' && (
                        <span className="text-[10px] text-gray-400">
                          {format(
                            endOfWeek(col.date, {
                              weekStartsOn: 1,
                            }),
                            'd MMM',
                            {
                              locale: th,
                            },
                          )}
                        </span>
                      )}
                    </div>
                  ))}
                  {view !== 'month' &&
                    eachMonthOfInterval({
                      start: rangeStart,
                      end: rangeEnd,
                    }).map((item) => (
                      <div
                        key={item.toISOString()}
                        className="absolute top-0 border-l-2 border-indigo-200 px-1 pointer-events-none"
                        style={{
                          left: differenceInDays(item, rangeStart) * pxPerDay,
                          top: 0,
                        }}
                      >
                        <span className="text-[10px] font-bold text-indigo-400 whitespace-nowrap">
                          {format(item, 'MMM yyyy', {
                            locale: th,
                          })}
                        </span>
                      </div>
                    ))}
                </div>
                <div
                  style={{
                    position: 'relative',
                  }}
                >
                  {view === 'day' &&
                    columns
                      .filter((col) => col.isWeekend)
                      .map((col, index) => (
                        <div
                          key={index}
                          className="absolute top-0 bottom-0 bg-red-50/60 pointer-events-none"
                          style={{
                            left: col.left,
                            width: col.width,
                            height: visible.length * ROW_HEIGHT,
                          }}
                        />
                      ))}
                  {todayLeft != null && (
                    <div
                      className="absolute top-0 bottom-0 z-20 pointer-events-none"
                      style={{
                        left: todayLeft,
                        height: visible.length * ROW_HEIGHT,
                      }}
                    >
                      <div className="w-0.5 h-full bg-red-400 opacity-70" />
                      <div className="absolute -top-0 left-0 -translate-x-1/2 bg-red-400 text-white text-[10px] px-1 py-0.5 rounded whitespace-nowrap">
                        วันนี้
                      </div>
                    </div>
                  )}
                  {columns.map((col, index) => (
                    <div
                      key={index}
                      className={`absolute top-0 pointer-events-none ${col.isMonthStart ? 'border-l border-gray-300' : 'border-l border-gray-100'}`}
                      style={{
                        left: col.left,
                        height: visible.length * ROW_HEIGHT,
                      }}
                    />
                  ))}
                  {visible.map((project, index) => {
                    const bar = getBar(project);
                    return (
                      <div
                        key={project.id}
                        className={`relative border-b border-gray-100 ${index % 2 == 1 ? 'bg-gray-50/40' : ''}`}
                        style={{
                          height: ROW_HEIGHT,
                        }}
                      >
                        <div
                          className="absolute top-1/2 -translate-y-1/2 h-7 rounded-md cursor-pointer flex items-center px-2 overflow-hidden transition-all hover:brightness-110 hover:shadow-md"
                          style={{
                            left: bar.left,
                            width: bar.width,
                            backgroundColor: bar.color,
                          }}
                          onClick={() => setEditing(project)}
                          onMouseEnter={(event) =>
                            setTooltip({
                              project,
                              x: event.clientX,
                              y: event.clientY,
                            })
                          }
                          onMouseLeave={() => setTooltip(null)}
                          onMouseMove={(event) =>
                            setTooltip(
                              (prev) =>
                                prev && {
                                  ...prev,
                                  x: event.clientX,
                                  y: event.clientY,
                                },
                            )
                          }
                        >
                          {bar.width > 50 && (
                            <span className="text-white text-xs font-medium truncate drop-shadow">
                              {project.name}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-3 items-center">
        {settings.statuses.map((status) => (
          <div key={status.label} className="flex items-center gap-1.5 text-xs text-gray-600">
            <span
              className="w-3 h-3 rounded-sm"
              style={{
                backgroundColor: status.color,
              }}
            />
            {status.label}
          </div>
        ))}
        <span className="text-xs text-gray-400 ml-2">· คลิกชื่อหรือแถบสีเพื่อแก้ไข</span>
        <div className="flex items-center gap-1.5 text-xs text-red-400 ml-2">
          <span className="w-0.5 h-3 bg-red-400 rounded" />
          วันนี้
        </div>
      </div>
      {tooltip && !editing && !showCreate && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-xl shadow-xl p-3 pointer-events-none text-sm"
          style={{
            left: tooltip.x + 14,
            top: tooltip.y - 10,
            maxWidth: 260,
          }}
        >
          <p className="font-semibold text-gray-900 mb-1.5">{tooltip.project.name}</p>
          <div className="mb-2">
            <StatusBadge status={tooltip.project.status} color={getStatusColor(tooltip.project.status)} />
          </div>
          <p className="text-gray-500 text-xs">
            <span className="text-gray-700 font-medium">Owner:</span> {tooltip.project.owner || '-'}
          </p>
          <p className="text-gray-500 text-xs">
            <span className="text-gray-700 font-medium">Product:</span> {tooltip.project.product || '-'}
          </p>
          <p className="text-gray-500 text-xs mt-1">
            <span className="text-gray-700 font-medium">UAT:</span> {formatDate(tooltip.project.uatStartDate)}
            {' → '}
            {formatDate(tooltip.project.uatEndDate)}
          </p>
          <p className="text-xs text-indigo-400 mt-1.5">คลิกเพื่อแก้ไข ✏️</p>
        </div>
      )}
      {showCreate && (
        <Modal title="สร้างโปรเจคใหม่" onClose={() => setShowCreate(false)}>
          <p className="text-xs text-gray-500 mb-4">
            ใส่ UAT Start Date และ UAT End Date เพื่อให้โปรเจคแสดงใน Timeline
          </p>
          <ProjectForm
            onSubmit={async (values) => {
              await addProject(values);
              setShowCreate(false);
            }}
            onCancel={() => setShowCreate(false)}
          />
        </Modal>
      )}
      {editing && (
        <Modal title={`แก้ไข: ${editing.name}`} onClose={() => setEditing(null)}>
          <ProjectForm
            initial={editing}
            onSubmit={async (values) => {
              await updateProject(editing.id, values);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
