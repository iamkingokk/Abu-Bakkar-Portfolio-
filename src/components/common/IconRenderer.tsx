import React from 'react';
import * as LucideIcons from 'lucide-react';

interface IconRendererProps {
  name: string;
  className?: string;
  size?: number;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = 'w-5 h-5', size }) => {
  // Normalize name
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, '');
  const IconComponent = (LucideIcons as any)[cleanName] || (LucideIcons as any)[name] || LucideIcons.Sparkles;

  return <IconComponent className={className} size={size} />;
};
