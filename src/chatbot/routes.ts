import type { RouteDefinition } from './types';

export const ROUTE_CATALOG: RouteDefinition[] = [
  {
    screenName: 'HomePage',
    label: 'Home',
    description: 'Main dashboard',
    keywords: ['home', 'dashboard', 'main screen'],
  },
  {
    screenName: 'HolidayList',
    label: 'Holidays',
    description: 'View company holidays and calendar',
    keywords: ['holiday', 'holidays', 'public holiday', 'calendar'],
  },
  {
    screenName: 'Attendance',
    label: 'Attendance',
    description: 'View attendance history and presence records',
    keywords: ['attendance', 'presence', 'check in', 'check out', 'work hours'],
  },
  {
    screenName: 'LeaveBalance',
    label: 'Leave Balance',
    description: 'Check remaining leave balance and history',
    keywords: ['leave balance', 'leave', 'time off', 'vacation days', 'sick leave'],
  },
  {
    screenName: 'LeaveApproval',
    label: 'Leave Approval',
    description: 'Approve or reject employee leave requests',
    keywords: ['leave approval', 'approve leave', 'leave requests', 'pending leave'],
  },
  {
    screenName: 'ResignationApproval',
    label: 'Resignation Approval',
    description: 'Review and approve employee resignation requests',
    keywords: ['resignation', 'resignation approval', 'approve resignation'],
  },
  {
    screenName: 'CompOffApproval',
    label: 'Comp Off',
    description: 'Compensatory off approval and management',
    keywords: ['comp off', 'compensatory', 'comp-off', 'overtime'],
  },
  {
    screenName: 'RegularisationApproval',
    label: 'Regularisation',
    description: 'Attendance regularisation approvals',
    keywords: ['regularisation', 'regularize', 'attendance correction', 'attendance fix'],
  },
  {
    screenName: 'Allowances',
    label: 'Allowances',
    description: 'View and manage employee allowances',
    keywords: ['allowance', 'allowances', 'benefits'],
  },
  {
    screenName: 'Advances',
    label: 'Advances',
    description: 'View and manage salary advances',
    keywords: ['advance', 'advances', 'salary advance', 'loan'],
  },
  {
    screenName: 'Approvals',
    label: 'Job Approvals',
    description: 'View and manage job approval requests',
    keywords: ['job approval', 'approvals', 'job requests', 'recruitment approval'],
  },
  {
    screenName: 'OpenPositions',
    label: 'Open Positions',
    description: 'View open job positions and vacancies',
    keywords: ['open positions', 'job openings', 'vacancies', 'recruitment'],
  },
  {
    screenName: 'OfferApproval',
    label: 'Offer Approval',
    description: 'Review and approve offer letters',
    keywords: ['offer approval', 'offer letter', 'job offer', 'offer'],
  },
  {
    screenName: 'ProbationConfirmation',
    label: 'Probation',
    description: 'Employee probation confirmation',
    keywords: ['probation', 'confirmation', 'probation confirmation', 'probation review'],
  },
  {
    screenName: 'Exit',
    label: 'Exit',
    description: 'Employee exit and separation process',
    keywords: ['exit', 'separation', 'offboarding', 'employee exit'],
  },
  {
    screenName: 'Birthdays',
    label: 'Birthdays',
    description: 'Employee birthdays and celebrations',
    keywords: ['birthday', 'birthdays', 'celebrations', 'wishes'],
  },
  {
    screenName: 'StarPerformers',
    label: 'Star Performers',
    description: 'Top performing employees recognition',
    keywords: ['star performers', 'top performers', 'stars', 'recognition', 'awards'],
  },
];
