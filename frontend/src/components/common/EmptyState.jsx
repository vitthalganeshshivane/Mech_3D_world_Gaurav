import { Box } from 'lucide-react';

export default function EmptyState({ icon: Icon = Box, title, description, action }) {
  return (
    <div className="bg-[#f5f5f5] p-12 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-full bg-white text-[#111111] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-medium text-[#111111]">{title}</h3>
      {description && <p className="text-sm text-[#707072] mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
