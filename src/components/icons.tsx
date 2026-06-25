import * as React from 'react';
import {
  Add,
  Activity as IconsaxActivity,
  ArrowDown2,
  ArrowLeft as IconsaxArrowLeft,
  ArrowRight as IconsaxArrowRight,
  ArrowSwapHorizontal,
  ArrowUp2,
  Bank,
  Box,
  BoxTick,
  Building,
  Buildings2,
  Calendar as IconsaxCalendar,
  Call,
  Chart2,
  Clock as IconsaxClock,
  ColorSwatch,
  Danger,
  Data,
  DocumentDownload,
  DocumentText,
  Edit2 as IconsaxEdit2,
  Element3,
  Export,
  Folder,
  FolderOpen as IconsaxFolderOpen,
  HambergerMenu,
  Hashtag,
  InfoCircle,
  Key,
  Layer,
  Lock as IconsaxLock,
  LogoutCurve,
  Maximize2 as IconsaxMaximize2,
  MinusSquare,
  NotificationBing,
  Profile2User,
  ProfileAdd,
  ProfileCircle,
  ProfileRemove,
  ProfileTick,
  Refresh2,
  RefreshCircle,
  SearchNormal1,
  ShieldCross,
  ShieldTick,
  ShoppingCart as IconsaxShoppingCart,
  Sms,
  TaskSquare,
  TickCircle,
  TickSquare,
  TimerStart,
  Trash,
  TruckFast,
  User as IconsaxUser,
  Warning2,
} from 'iconsax-react';
import type { IconProps } from 'iconsax-react';

type IconsaxComponent = React.ComponentType<IconProps>;

function withLinearIcon(Icon: IconsaxComponent) {
  const Component = React.forwardRef<SVGSVGElement, IconProps>(
    ({ color = 'currentColor', variant = 'Linear', size = 24, ...props }, ref) => (
      <Icon ref={ref} color={color} variant={variant} size={size} {...props} />
    )
  );
  Component.displayName = Icon.displayName ?? 'IconsaxIcon';
  return Component;
}

export const Activity = withLinearIcon(IconsaxActivity);
export const AlertCircle = withLinearIcon(Danger);
export const AlertTriangle = withLinearIcon(Warning2);
export const ArrowLeft = withLinearIcon(IconsaxArrowLeft);
export const ArrowRight = withLinearIcon(IconsaxArrowRight);
export const ArrowRightLeft = withLinearIcon(ArrowSwapHorizontal);
export const ArrowUpRight = withLinearIcon(Export);
export const BarChart3 = withLinearIcon(Chart2);
export const Bell = withLinearIcon(NotificationBing);
export const Building2 = withLinearIcon(Buildings2);
export const BuildingIcon = withLinearIcon(Building);
export const Calendar = withLinearIcon(IconsaxCalendar);
export const Check = withLinearIcon(TickSquare);
export const CheckIcon = withLinearIcon(TickSquare);
export const CheckCircle = withLinearIcon(TickCircle);
export const CheckCircle2 = withLinearIcon(TickCircle);
export const ChevronDown = withLinearIcon(ArrowDown2);
export const ChevronDownIcon = withLinearIcon(ArrowDown2);
export const ChevronRightIcon = withLinearIcon(IconsaxArrowRight);
export const ChevronUp = withLinearIcon(ArrowUp2);
export const ChevronUpIcon = withLinearIcon(ArrowUp2);
export const Clock = withLinearIcon(IconsaxClock);
export const Cpu = withLinearIcon(Data);
export const Database = withLinearIcon(Data);
export const Download = withLinearIcon(DocumentDownload);
export const Edit = withLinearIcon(IconsaxEdit2);
export const Edit2 = withLinearIcon(IconsaxEdit2);
export const FileCheck2 = withLinearIcon(TaskSquare);
export const FileSpreadsheet = withLinearIcon(DocumentText);
export const FileText = withLinearIcon(DocumentText);
export const FolderDot = withLinearIcon(Folder);
export const FolderOpen = withLinearIcon(IconsaxFolderOpen);
export const Hash = withLinearIcon(Hashtag);
export const Hourglass = withLinearIcon(TimerStart);
export const Info = withLinearIcon(InfoCircle);
export const KeyRound = withLinearIcon(Key);
export const Landmark = withLinearIcon(Bank);
export const Layers = withLinearIcon(Layer);
export const LayoutDashboard = withLinearIcon(Element3);
export const Loader2 = withLinearIcon(Refresh2);
export const Lock = withLinearIcon(IconsaxLock);
export const LogOut = withLinearIcon(LogoutCurve);
export const Mail = withLinearIcon(Sms);
export const Maximize2 = withLinearIcon(IconsaxMaximize2);
export const Minimize2 = withLinearIcon(MinusSquare);
export const Package = withLinearIcon(Box);
export const PackageCheck = withLinearIcon(BoxTick);
export const Palette = withLinearIcon(ColorSwatch);
export const Phone = withLinearIcon(Call);
export const Plus = withLinearIcon(Add);
const PowerIcon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
      <line x1="12" y1="2" x2="12" y2="12" />
    </svg>
  )
);
PowerIcon.displayName = 'PowerIcon';

export const Power = PowerIcon;
export const RotateCcw = withLinearIcon(RefreshCircle);
export const ReloadIcon = withLinearIcon(Refresh2);
export const Search = withLinearIcon(SearchNormal1);
export const ShieldAlert = withLinearIcon(ShieldCross);
export const ShieldCheck = withLinearIcon(ShieldTick);
export const ShoppingCart = withLinearIcon(IconsaxShoppingCart);
export const Trash2 = withLinearIcon(Trash);
export const Truck = withLinearIcon(TruckFast);
export const User = withLinearIcon(IconsaxUser);
export const UserCheck = withLinearIcon(ProfileTick);
export const UserCircle = withLinearIcon(ProfileCircle);
export const UserPlus = withLinearIcon(ProfileAdd);
export const Users = withLinearIcon(Profile2User);
export const UserX = withLinearIcon(ProfileRemove);
const CloseX = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
);
CloseX.displayName = 'CloseX';

export const X = CloseX;
export const XCircle = CloseX;
export const XIcon = CloseX;
export const Menu = withLinearIcon(HambergerMenu);

const DoubleChevronLeftIcon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
);
DoubleChevronLeftIcon.displayName = 'ChevronLeft';

export const ChevronLeftSmall = DoubleChevronLeftIcon;

const DoubleChevronRightIcon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
);
DoubleChevronRightIcon.displayName = 'ChevronRight';

export const ChevronRightSmall = DoubleChevronRightIcon;


const RulerHorizontalIcon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M5 6v12M19 6v12" />
      <path d="M5 12h14" />
      <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
    </svg>
  )
);
RulerHorizontalIcon.displayName = 'RulerHorizontal';
export const RulerHorizontal = RulerHorizontalIcon;

const WindingGaugeIcon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
      <path d="m14.5 9.5-2.5 2.5" />
    </svg>
  )
);
WindingGaugeIcon.displayName = 'WindingGauge';
export const WindingGauge = WindingGaugeIcon;

const CylinderRollIcon = React.forwardRef<SVGSVGElement, IconProps>(
  ({ color = 'currentColor', size = 24, ...props }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <ellipse cx="12" cy="6" rx="8" ry="3.5" />
      <ellipse cx="12" cy="6" rx="3.5" ry="1.5" />
      <path d="M4 6v11c0 1.93 3.58 3.5 8 3.5s8-1.57 8-3.5V6" />
    </svg>
  )
);
CylinderRollIcon.displayName = 'CylinderRoll';
export const CylinderRoll = CylinderRollIcon;

export const Grid2x2 = withLinearIcon(Element3);

export { BuildingIcon as Building };
