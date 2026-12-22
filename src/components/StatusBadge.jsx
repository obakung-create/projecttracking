export default function StatusBadge({ status, color }) {
  const backgroundColor = color ? color + '22' : '#6B728022';
  const textColor = color ?? '#6B7280';
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
      style={{
        backgroundColor,
        color: textColor,
        border: `1px solid ${textColor}44`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full mr-1.5 flex-shrink-0"
        style={{
          backgroundColor: textColor,
        }}
      />
      {status}
    </span>
  );
}
