import {
  ActivityIcon,
  BabyIcon,
  BoneIcon,
  BrainIcon,
  EarIcon,
  EyeIcon,
  HeartPulseIcon,
  type LucideIcon,
  PillIcon,
  SparklesIcon,
  StethoscopeIcon,
} from "lucide-react";

export const departmentIcons: Record<string, LucideIcon> = {
  "heart-pulse": HeartPulseIcon,
  brain: BrainIcon,
  baby: BabyIcon,
  sparkles: SparklesIcon,
  bone: BoneIcon,
  stethoscope: StethoscopeIcon,
  eye: EyeIcon,
  ear: EarIcon,
  pill: PillIcon,
  activity: ActivityIcon,
};

export function DepartmentIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = departmentIcons[icon] ?? StethoscopeIcon;
  return <Icon className={className} />;
}
