export default function GlassCard({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`glass rounded-2xl p-6 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
