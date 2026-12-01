import {
  Activity,
  BriefcaseMedical,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  type LucideIcon,
  PersonStanding,
  Ribbon,
  ScanLine,
  Stethoscope,
} from "lucide-react";

// Biểu tượng theo loại gói (tag đầu tiên) và theo nhóm hạng mục; chỉ để nhận diện nhanh, luôn đi kèm chữ.
const TAG_ICON: Record<string, LucideIcon> = {
  "tong-quat": Stethoscope,
  "tim-mach": HeartPulse,
  "ung-thu": Ribbon,
  "cao-tuoi": PersonStanding,
  "tien-hon-nhan": HeartHandshake,
  "doanh-nghiep": BriefcaseMedical,
};

const CATEGORY_ICON: Record<string, LucideIcon> = {
  kham: Stethoscope,
  "xet-nghiem": FlaskConical,
  "chan-doan-hinh-anh": ScanLine,
  "tham-do-chuc-nang": Activity,
};

export function PackageIcon({ tags }: { tags: string[] }) {
  const Icon = TAG_ICON[tags[0]] ?? Stethoscope;
  return <Icon aria-hidden="true" />;
}

export function CategoryIcon({ category }: { category: string }) {
  const Icon = CATEGORY_ICON[category] ?? Stethoscope;
  return <Icon aria-hidden="true" />;
}
